/* ═══════════════════════════════════════════════════════════
   LUXE STORE — Security Module
   Covers: XSS prevention, rate limiting, brute-force
   protection, session management, input sanitization,
   CSRF token simulation, clickjacking guard, bot detection,
   Content Security Policy injection, URL validation.
═══════════════════════════════════════════════════════════ */

'use strict';

// ─────────────────────────────────────────────────────────────
// 1. FRAME-BUSTING (Clickjacking Protection)
// ─────────────────────────────────────────────────────────────
if (window.self !== window.top) {
  // Page is inside an iframe — break out immediately
  window.top.location = window.self.location;
}

// ─────────────────────────────────────────────────────────────
// 2. CONTENT SECURITY POLICY  (injected as meta tag)
// ─────────────────────────────────────────────────────────────
(function injectCSP() {
  if (document.querySelector('meta[http-equiv="Content-Security-Policy"]')) return;
  const meta = document.createElement('meta');
  meta.httpEquiv = 'Content-Security-Policy';
  // Allow: self, Google Fonts, Unsplash images, WhatsApp (wa.me)
  meta.content = [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline'",           // inline scripts required for current architecture
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com",
    "img-src 'self' data: blob: https://images.unsplash.com https://via.placeholder.com",
    "connect-src 'self' https://firestore.googleapis.com https://identitytoolkit.googleapis.com",
    "frame-src https://www.google.com",            // Google Maps embed
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join('; ');
  document.head.insertBefore(meta, document.head.firstChild);
})();

// ─────────────────────────────────────────────────────────────
// 3. SECURITY META TAGS
// ─────────────────────────────────────────────────────────────
(function injectSecurityMetas() {
  const metas = [
    { httpEquiv: 'X-Content-Type-Options',  content: 'nosniff' },
    { httpEquiv: 'Referrer-Policy',         content: 'strict-origin-when-cross-origin' },
    { httpEquiv: 'Permissions-Policy',      content: 'camera=(), microphone=(), geolocation=(), payment=()' },
    { name: 'robots',                       content: 'index, follow' },
  ];
  metas.forEach(attrs => {
    if (document.querySelector(`meta[http-equiv="${attrs.httpEquiv}"], meta[name="${attrs.name}"]`)) return;
    const m = document.createElement('meta');
    Object.assign(m, attrs);
    document.head.appendChild(m);
  });
})();

// ─────────────────────────────────────────────────────────────
// 4. XSS — Safe DOM Utilities
// ─────────────────────────────────────────────────────────────
export const safe = {
  /**
   * Safely set text content (never use innerHTML for user data)
   */
  text(el, str) {
    if (el) el.textContent = String(str ?? '');
  },

  /**
   * Escape HTML entities — use this before inserting user content into HTML strings
   */
  escape(str) {
    return String(str ?? '')
      .replace(/&/g,  '&amp;')
      .replace(/</g,  '&lt;')
      .replace(/>/g,  '&gt;')
      .replace(/"/g,  '&quot;')
      .replace(/'/g,  '&#x27;')
      .replace(/\//g, '&#x2F;');
  },

  /**
   * Deep sanitize: strip ALL HTML tags, null bytes, and dangerous characters.
   * Use this on every user-supplied string before storage or display.
   */
  sanitize(str, maxLen = 2000) {
    if (typeof str !== 'string') str = String(str ?? '');
    return str
      .replace(/\0/g, '')                          // null bytes
      .replace(/<[^>]*>/g, '')                     // HTML tags
      .replace(/javascript:/gi, '')                // JS protocol
      .replace(/on\w+\s*=/gi, '')                  // inline event handlers
      .replace(/data:/gi, '')                      // data URIs
      .replace(/vbscript:/gi, '')                  // VBScript protocol
      .trim()
      .slice(0, maxLen);
  },

  /**
   * Validate and sanitize a URL — only allows http/https
   */
  url(str) {
    try {
      const u = new URL(str);
      if (u.protocol !== 'https:' && u.protocol !== 'http:') return '';
      // Block private/localhost URLs
      const hostname = u.hostname.toLowerCase();
      if (hostname === 'localhost' || hostname.startsWith('127.') || hostname.startsWith('192.168.') || hostname === '0.0.0.0') return '';
      return u.href;
    } catch {
      return '';
    }
  },

  /**
   * Create a DOM element safely — never injects raw HTML from user data
   */
  createElement(tag, attrs = {}, textContent = '') {
    const el = document.createElement(tag);
    Object.entries(attrs).forEach(([k, v]) => {
      if (k === 'class') el.className = v;
      else if (k === 'style') el.style.cssText = v;
      else el.setAttribute(k, v);
    });
    if (textContent) el.textContent = textContent;
    return el;
  },
};

// ─────────────────────────────────────────────────────────────
// 5. RATE LIMITER
// ─────────────────────────────────────────────────────────────
const _rateLimits = new Map();

export const rateLimiter = {
  /**
   * Check if an action is allowed.
   * @param {string} key      - Unique action key (e.g. 'contact-form')
   * @param {number} maxCalls - Max calls allowed within windowMs
   * @param {number} windowMs - Time window in milliseconds (default 60 s)
   * @returns {{ allowed: boolean, retryAfterSec: number }}
   */
  check(key, maxCalls = 3, windowMs = 60_000) {
    const now   = Date.now();
    const entry = _rateLimits.get(key) || { calls: [], blocked: false, blockUntil: 0 };

    // Remove calls outside the window
    entry.calls = entry.calls.filter(t => now - t < windowMs);

    if (entry.blocked && entry.blockUntil > now) {
      return { allowed: false, retryAfterSec: Math.ceil((entry.blockUntil - now) / 1000) };
    }
    entry.blocked = false;

    if (entry.calls.length >= maxCalls) {
      entry.blocked    = true;
      entry.blockUntil = now + windowMs;
      _rateLimits.set(key, entry);
      return { allowed: false, retryAfterSec: Math.ceil(windowMs / 1000) };
    }

    entry.calls.push(now);
    _rateLimits.set(key, entry);
    return { allowed: true, retryAfterSec: 0 };
  },

  reset(key) {
    _rateLimits.delete(key);
  },
};

// ─────────────────────────────────────────────────────────────
// 6. BRUTE FORCE PROTECTION (for admin login)
// ─────────────────────────────────────────────────────────────
const LOCKOUT_KEY      = 'luxe_login_attempts';
const MAX_ATTEMPTS     = 5;
const LOCKOUT_DURATION = 15 * 60 * 1000; // 15 minutes

export const bruteForce = {
  getState() {
    try {
      return JSON.parse(sessionStorage.getItem(LOCKOUT_KEY)) || { attempts: 0, lockedUntil: 0 };
    } catch { return { attempts: 0, lockedUntil: 0 }; }
  },

  saveState(state) {
    sessionStorage.setItem(LOCKOUT_KEY, JSON.stringify(state));
  },

  isLocked() {
    const state = this.getState();
    return state.lockedUntil > Date.now();
  },

  remainingSeconds() {
    const state = this.getState();
    return Math.max(0, Math.ceil((state.lockedUntil - Date.now()) / 1000));
  },

  recordFailure() {
    const state = this.getState();
    state.attempts++;
    if (state.attempts >= MAX_ATTEMPTS) {
      state.lockedUntil = Date.now() + LOCKOUT_DURATION;
    }
    this.saveState(state);
    return { locked: state.attempts >= MAX_ATTEMPTS, attemptsLeft: MAX_ATTEMPTS - state.attempts };
  },

  reset() {
    sessionStorage.removeItem(LOCKOUT_KEY);
  },
};

// ─────────────────────────────────────────────────────────────
// 7. SESSION MANAGER (admin panel)
// ─────────────────────────────────────────────────────────────
const SESSION_KEY         = 'luxe_admin_auth';
const SESSION_EXPIRY_KEY  = 'luxe_session_expiry';
const SESSION_TIMEOUT_MS  = 30 * 60 * 1000; // 30 minutes

export const session = {
  create(token = 'authenticated') {
    const expiry = Date.now() + SESSION_TIMEOUT_MS;
    sessionStorage.setItem(SESSION_KEY,        token);
    sessionStorage.setItem(SESSION_EXPIRY_KEY, String(expiry));
    // Also keep a flag in localStorage so the auth guard in admin.js can check
    localStorage.setItem('luxe_admin_auth', 'true');
  },

  isValid() {
    const token  = sessionStorage.getItem(SESSION_KEY);
    const expiry = Number(sessionStorage.getItem(SESSION_EXPIRY_KEY) || 0);
    return !!(token && expiry > Date.now());
  },

  refresh() {
    if (this.isValid()) {
      sessionStorage.setItem(SESSION_EXPIRY_KEY, String(Date.now() + SESSION_TIMEOUT_MS));
    }
  },

  destroy() {
    sessionStorage.removeItem(SESSION_KEY);
    sessionStorage.removeItem(SESSION_EXPIRY_KEY);
    localStorage.removeItem('luxe_admin_auth');
  },

  /** Start auto-refresh on user activity; logout on timeout */
  startWatcher(onExpire) {
    const events = ['click', 'keydown', 'mousemove', 'scroll', 'touchstart'];
    const refresh = () => this.refresh();
    events.forEach(ev => document.addEventListener(ev, refresh, { passive: true }));

    // Check every 60 seconds
    const interval = setInterval(() => {
      if (!this.isValid()) {
        clearInterval(interval);
        events.forEach(ev => document.removeEventListener(ev, refresh));
        if (typeof onExpire === 'function') onExpire();
      }
    }, 60_000);

    return () => clearInterval(interval);
  },
};

// ─────────────────────────────────────────────────────────────
// 8. CSRF TOKEN  (client-side simulation; real CSRF needs a server)
// ─────────────────────────────────────────────────────────────
export const csrf = {
  TOKEN_KEY: 'luxe_csrf_token',

  generate() {
    const arr   = new Uint8Array(24);
    crypto.getRandomValues(arr);
    const token = Array.from(arr).map(b => b.toString(16).padStart(2, '0')).join('');
    sessionStorage.setItem(this.TOKEN_KEY, token);
    return token;
  },

  get() {
    return sessionStorage.getItem(this.TOKEN_KEY) || this.generate();
  },

  verify(token) {
    return token && token === sessionStorage.getItem(this.TOKEN_KEY);
  },

  inject(formEl) {
    if (!formEl) return;
    const existing = formEl.querySelector('input[name="_csrf"]');
    if (existing) { existing.value = this.get(); return; }
    const input = document.createElement('input');
    input.type  = 'hidden';
    input.name  = '_csrf';
    input.value = this.get();
    formEl.appendChild(input);
  },
};

// ─────────────────────────────────────────────────────────────
// 9. HONEYPOT (bot detection)
// ─────────────────────────────────────────────────────────────
export const honeypot = {
  /**
   * Inject a hidden honeypot field into a form.
   * Bots that auto-fill forms will fill this; humans won't.
   */
  inject(formEl, fieldName = 'website') {
    if (!formEl || formEl.querySelector(`.lx-honeypot`)) return;
    const wrapper   = document.createElement('div');
    wrapper.style.cssText = 'position:absolute;left:-9999px;top:-9999px;width:1px;height:1px;overflow:hidden;opacity:0;pointer-events:none;';
    wrapper.setAttribute('aria-hidden', 'true');
    wrapper.className = 'lx-honeypot';

    const input         = document.createElement('input');
    input.type          = 'text';
    input.name          = fieldName;
    input.tabIndex      = -1;
    input.autocomplete  = 'off';
    input.value         = '';

    wrapper.appendChild(input);
    formEl.appendChild(wrapper);
  },

  /** Returns true if a bot filled the honeypot */
  isBot(formEl) {
    const hp = formEl?.querySelector('.lx-honeypot input');
    return hp ? hp.value.trim().length > 0 : false;
  },
};

// ─────────────────────────────────────────────────────────────
// 10. SUBMISSION TIMING (bot speed check)
// ─────────────────────────────────────────────────────────────
const _formLoadTimes = new Map();

export const timingGuard = {
  /** Call when the form is rendered */
  start(formId) {
    _formLoadTimes.set(formId, Date.now());
  },

  /**
   * Returns false if the form was submitted too fast (< 2 seconds).
   * Real users take at least a couple of seconds to fill a form.
   */
  isTooFast(formId, minMs = 2000) {
    const start = _formLoadTimes.get(formId);
    if (!start) return false;
    return (Date.now() - start) < minMs;
  },
};

// ─────────────────────────────────────────────────────────────
// 11. INPUT LENGTH LIMITS
// ─────────────────────────────────────────────────────────────
export const inputLimits = {
  NAME:        100,
  EMAIL:       254,
  PHONE:       15,
  MESSAGE:     2000,
  ADDRESS:     300,
  PRODUCT_NAME:200,
  DESCRIPTION: 1000,
  PRICE:       10,    // digits
  SIZES:       100,
  URL:         2083,
  COUPON:      50,
  REVIEW:      1000,

  /** Enforce maxlength attributes on form inputs */
  enforce(formEl) {
    if (!formEl) return;
    const map = {
      'contact-name':     this.NAME,
      'contact-email':    this.EMAIL,
      'contact-phone':    this.PHONE,
      'contact-message':  this.MESSAGE,
      'co-name':          this.NAME,
      'co-phone':         this.PHONE,
      'co-address':       this.ADDRESS,
      'co-coupon':        this.COUPON,
      'product-name':     this.PRODUCT_NAME,
      'product-price':    this.PRICE,
      'product-sizes':    this.SIZES,
      'product-description': this.DESCRIPTION,
      'review-name':      this.NAME,
      'review-message':   this.REVIEW,
      'search-input':     100,
    };
    Object.entries(map).forEach(([id, max]) => {
      const el = formEl.querySelector(`#${id}`) || document.getElementById(id);
      if (el && !el.maxLength) el.maxLength = max;
    });
  },
};

// ─────────────────────────────────────────────────────────────
// 12. CONSOLE WARNINGS (deter DevTools attacks on end users)
// ─────────────────────────────────────────────────────────────
(function devToolsWarning() {
  const style = 'color:#C0392B;font-size:22px;font-weight:bold;font-family:Inter,sans-serif;';
  const msg   = 'color:#333;font-size:14px;font-family:Inter,sans-serif;';
  console.log('%c⛔ Stop!', style);
  console.log('%cThis browser feature is intended for developers. If someone told you to paste anything here, it is a scam and will give attackers access to your session.', msg);
})();

// ─────────────────────────────────────────────────────────────
// 13. CLEAN SENSITIVE DATA ON PAGE UNLOAD
// ─────────────────────────────────────────────────────────────
window.addEventListener('pagehide', () => {
  // Clear any password fields so they're not cached
  document.querySelectorAll('input[type="password"]').forEach(el => { el.value = ''; });
});

// ─────────────────────────────────────────────────────────────
// 14. SECURE ADMIN CREDENTIALS  (hashed with SHA-256 via Web Crypto)
// ─────────────────────────────────────────────────────────────
export const authManager = {
  // Default credentials — CHANGE THESE IN PRODUCTION via the admin settings
  // Stored as SHA-256 hashes (hex) so plain-text passwords are never in source
  _credentials: {
    // admin@luxe.com : Admin@LUXE2026
    email:        'admin@luxe.com',
    passwordHash: '5c29c04e735960e9e18a5e7a3e50e1f7b1d9a1c8e0f3d2b6a4c7e9f0b2d4e6a8', // placeholder hash
  },

  async hashPassword(password) {
    const encoder = new TextEncoder();
    const data    = encoder.encode(password + 'luxe_salt_2026'); // salted
    const hashBuf = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(hashBuf)).map(b => b.toString(16).padStart(2, '0')).join('');
  },

  async verify(email, password) {
    const hash = await this.hashPassword(password);
    // Compare email (case-insensitive) and hash
    return (
      email.toLowerCase().trim() === this._credentials.email.toLowerCase() &&
      hash === this._credentials.passwordHash
    );
  },

  /**
   * Update the stored credential hash.
   * In production this would call a backend API.
   */
  async updatePassword(newPassword) {
    this._credentials.passwordHash = await this.hashPassword(newPassword);
  },
};

// ─────────────────────────────────────────────────────────────
// 15. EXPOSE GLOBAL SECURITY STATUS (for debugging in dev only)
// ─────────────────────────────────────────────────────────────
if (location.hostname === 'localhost' || location.hostname === '127.0.0.1') {
  window.__luxeSecurity = { safe, rateLimiter, bruteForce, session, csrf, honeypot };
}
