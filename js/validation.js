/* ═══════════════════════════════════════════════════
   LUXE — Shared Validation & Toast Notification System
═══════════════════════════════════════════════════ */

// ── Inject Styles ──────────────────────────────────
(function injectStyles() {
  if (document.getElementById('luxe-validation-styles')) return;
  const style = document.createElement('style');
  style.id = 'luxe-validation-styles';
  style.textContent = `
    /* ── Toast Container ── */
    #toast-container {
      position: fixed;
      top: 88px;
      right: 24px;
      z-index: 99999;
      display: flex;
      flex-direction: column;
      gap: 10px;
      pointer-events: none;
      max-width: 380px;
      width: calc(100vw - 48px);
    }
    .lx-toast {
      background: #1A1A1A;
      color: #fff;
      padding: 14px 18px 14px 16px;
      border-radius: 4px;
      display: flex;
      align-items: flex-start;
      gap: 12px;
      box-shadow: 0 8px 32px rgba(0,0,0,0.22), 0 2px 8px rgba(0,0,0,0.12);
      pointer-events: all;
      animation: lxToastIn 0.38s cubic-bezier(0.34,1.56,0.64,1) forwards;
      font-family: 'Inter', sans-serif;
      font-size: 0.85rem;
      line-height: 1.5;
      border-left: 3px solid #C9A96E;
    }
    .lx-toast.lx-success { border-left-color: #27AE60; }
    .lx-toast.lx-error   { border-left-color: #C0392B; }
    .lx-toast.lx-info    { border-left-color: #C9A96E; }
    .lx-toast.lx-warning { border-left-color: #E67E22; }
    .lx-toast.lx-out {
      animation: lxToastOut 0.28s ease forwards;
    }
    .lx-toast-icon { flex-shrink:0; width:18px; height:18px; margin-top:2px; }
    .lx-toast-icon.lx-success { color:#27AE60; }
    .lx-toast-icon.lx-error   { color:#C0392B; }
    .lx-toast-icon.lx-info    { color:#C9A96E; }
    .lx-toast-icon.lx-warning { color:#E67E22; }
    .lx-toast-body { flex:1; min-width:0; }
    .lx-toast-title { font-weight:700; font-size:0.88rem; color:#fff; margin-bottom:2px; }
    .lx-toast-msg   { color:rgba(255,255,255,0.65); font-size:0.82rem; }
    .lx-toast-close {
      background:none; border:none; color:rgba(255,255,255,0.35);
      cursor:pointer; font-size:1rem; padding:0 0 0 8px; flex-shrink:0;
      line-height:1; transition:color 0.2s; margin-top:1px;
    }
    .lx-toast-close:hover { color:#fff; }

    /* ── Progress bar ── */
    .lx-toast-progress {
      position:absolute; bottom:0; left:0; height:2px;
      background:rgba(255,255,255,0.25); border-radius:0 0 4px 4px;
      animation: lxProgress var(--dur,4s) linear forwards;
    }
    @keyframes lxProgress { from{width:100%} to{width:0} }
    @keyframes lxToastIn {
      from{opacity:0;transform:translateX(60px) scale(0.92)}
      to  {opacity:1;transform:translateX(0)    scale(1)}
    }
    @keyframes lxToastOut {
      from{opacity:1;transform:translateX(0);max-height:120px}
      to  {opacity:0;transform:translateX(60px);max-height:0;padding:0;margin:0}
    }

    /* ── Field validation ── */
    .form-control.lx-invalid {
      border-color: #C0392B !important;
      background: rgba(192,57,43,0.03) !important;
      animation: lxShake 0.38s ease;
    }
    .form-control.lx-valid { border-color: #27AE60 !important; }
    .lx-field-error {
      color:#C0392B; font-size:0.76rem; margin-top:5px;
      display:flex; align-items:center; gap:5px;
      font-family:'Inter',sans-serif; animation:lxFadeDown 0.2s ease;
    }
    @keyframes lxShake {
      0%,100%{transform:translateX(0)}
      20%{transform:translateX(-5px)}40%{transform:translateX(5px)}
      60%{transform:translateX(-3px)}80%{transform:translateX(3px)}
    }
    @keyframes lxFadeDown {
      from{opacity:0;transform:translateY(-4px)}
      to  {opacity:1;transform:translateY(0)}
    }

    /* ── Spinner ── */
    .lx-spinner {
      display:inline-block; width:14px; height:14px;
      border:2px solid rgba(255,255,255,0.3);
      border-top-color:#fff; border-radius:50%;
      animation:lxSpin 0.7s linear infinite;
      vertical-align:middle; margin-right:6px;
    }
    @keyframes lxSpin { to{transform:rotate(360deg)} }

    /* ── Form success overlay ── */
    .lx-success-overlay {
      text-align:center; padding:40px 20px;
      animation:lxFadeUp 0.5s ease forwards;
    }
    .lx-success-circle {
      width:72px; height:72px; border-radius:50%;
      background:rgba(39,174,96,0.1); border:2px solid #27AE60;
      display:flex; align-items:center; justify-content:center;
      margin:0 auto 20px;
    }
    .lx-success-circle svg { color:#27AE60; }
    .lx-success-overlay h3 {
      font-family:'Playfair Display',serif;
      font-size:1.5rem; margin-bottom:8px; color:#1A1A1A;
    }
    .lx-success-overlay p { color:#9A9A9A; font-size:0.9rem; line-height:1.6; }
    @keyframes lxFadeUp {
      from{opacity:0;transform:translateY(20px)}
      to  {opacity:1;transform:translateY(0)}
    }

    /* ── Loading skeleton ── */
    .lx-skeleton {
      background: linear-gradient(90deg, #f0ede8 25%, #e8e4de 50%, #f0ede8 75%);
      background-size: 200% 100%;
      animation: lxSkeleton 1.4s ease infinite;
      border-radius:3px;
    }
    @keyframes lxSkeleton {
      0%  { background-position:200% 0 }
      100%{ background-position:-200% 0 }
    }
  `;
  document.head.appendChild(style);

  // Create toast container
  const container = document.createElement('div');
  container.id = 'toast-container';
  document.body.appendChild(container);
})();

// ══ PUBLIC TOAST API ══════════════════════════════
const ICONS = {
  success: `<svg class="lx-toast-icon lx-success" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><path d="M9 12l2 2 4-4"/></svg>`,
  error:   `<svg class="lx-toast-icon lx-error"   viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>`,
  info:    `<svg class="lx-toast-icon lx-info"    viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`,
  warning: `<svg class="lx-toast-icon lx-warning" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`,
};

export const toast = {
  show(type, title, message = '', duration = 4500) {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const el = document.createElement('div');
    el.className = `lx-toast lx-${type}`;
    el.style.position = 'relative';
    el.innerHTML = `
      ${ICONS[type] || ICONS.info}
      <div class="lx-toast-body">
        <div class="lx-toast-title">${title}</div>
        ${message ? `<div class="lx-toast-msg">${message}</div>` : ''}
      </div>
      <button class="lx-toast-close" aria-label="Close">✕</button>
      <div class="lx-toast-progress" style="--dur:${duration}ms"></div>
    `;
    const timer = setTimeout(() => this._dismiss(el), duration);
    el.querySelector('.lx-toast-close').onclick = () => { clearTimeout(timer); this._dismiss(el); };
    container.appendChild(el);
    return el;
  },
  _dismiss(el) {
    el.classList.add('lx-out');
    setTimeout(() => el.remove(), 300);
  },
  success(title, msg, dur) { return this.show('success', title, msg, dur); },
  error(title, msg, dur)   { return this.show('error',   title, msg, dur); },
  info(title, msg, dur)    { return this.show('info',    title, msg, dur); },
  warning(title, msg, dur) { return this.show('warning', title, msg, dur); },
};

// ══ VALIDATION HELPERS ════════════════════════════
export const validate = {
  /** Attach live (blur + input) validation to every .form-control inside formEl */
  init(formEl) {
    if (!formEl) return;
    formEl.querySelectorAll('.form-control').forEach(input => {
      input.addEventListener('blur', () => this._checkField(input));
      input.addEventListener('input', () => {
        if (input.classList.contains('lx-invalid')) this._checkField(input);
      });
    });
  },

  /** Validate a single input, returns error string or '' */
  _checkField(input) {
    const val = (input.value || '').trim();
    let err = '';

    if (input.required && !val) {
      const label = input.closest('.form-group')?.querySelector('label')?.textContent?.replace('*','').trim() || 'This field';
      err = `${label} is required.`;
    } else if (input.type === 'email' && val) {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) err = 'Please enter a valid email address.';
    } else if (input.type === 'tel' && val) {
      const digits = val.replace(/\D/g, '');
      if (digits.length !== 10) err = 'Phone number must contain exactly 10 digits.';
    } else if (input.type === 'number' && val) {
      if (parseFloat(val) <= 0) err = 'Value must be greater than 0.';
    } else if (input.id === 'contact-message' && val && val.length < 10) {
      err = 'Message must be at least 10 characters.';
    } else if (input.id === 'co-address' && val && val.length < 10) {
      err = 'Please enter a complete delivery address.';
    } else if (input.id === 'co-name' && val && val.length < 2) {
      err = 'Name must be at least 2 characters.';
    } else if (input.id === 'review-message' && val && val.length < 10) {
      err = 'Review must be at least 10 characters.';
    }

    this._applyFieldState(input, err);
    return err;
  },

  _applyFieldState(input, error) {
    // Remove old error
    const prev = input.parentElement?.querySelector('.lx-field-error');
    if (prev) prev.remove();

    if (error) {
      input.classList.add('lx-invalid');
      input.classList.remove('lx-valid');
      const errEl = document.createElement('p');
      errEl.className = 'lx-field-error';
      errEl.innerHTML = `<svg width="11" height="11" viewBox="0 0 24 24" fill="#C0392B"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="13" stroke="#fff" stroke-width="2.5"/><circle cx="12" cy="17" r="1.2" fill="#fff"/></svg> ${error}`;
      input.insertAdjacentElement('afterend', errEl);
    } else if (input.value.trim()) {
      input.classList.remove('lx-invalid');
      input.classList.add('lx-valid');
    }
  },

  /** Validate ALL .form-control in a form. Returns true if all pass. */
  validateAll(formEl) {
    let valid = true;
    formEl.querySelectorAll('.form-control').forEach(input => {
      const err = this._checkField(input);
      if (err) valid = false;
    });
    return valid;
  },

  /** Validate checkout delivery fields (outside a <form> tag) */
  validateCheckout() {
    const fields = [
      { id: 'co-name',    label: 'Full Name' },
      { id: 'co-phone',   label: 'Phone Number' },
      { id: 'co-address', label: 'Delivery Address' },
    ];
    let valid = true;
    fields.forEach(({ id, label }) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.classList.add('form-control');
      const val = el.value.trim();
      let err = '';
      if (!val) err = `${label} is required.`;
      else if (id === 'co-phone') {
        const digits = val.replace(/\D/g, '');
        if (digits.length !== 10) err = 'Phone number must contain exactly 10 digits.';
      } else if (id === 'co-name' && val.length < 2) err = 'Name must be at least 2 characters.';
      else if (id === 'co-address' && val.length < 10) err = 'Please enter a complete delivery address.';
      this._applyFieldState(el, err);
      if (err) valid = false;
    });
    return valid;
  },

  /** Validate product form in admin */
  validateProduct(formEl) {
    let valid = true;
    const checks = [
      { id: 'product-name',     test: v => !v,             msg: 'Product name is required.' },
      { id: 'product-price',    test: v => !v || +v <= 0,  msg: 'Price must be greater than ₹0.' },
      { id: 'product-category', test: v => !v,             msg: 'Category is required.' },
      { id: 'product-sizes',    test: v => !v,             msg: 'At least one size is required.' },
    ];
    checks.forEach(({ id, test, msg }) => {
      const el = document.getElementById(id);
      if (!el) return;
      const val = (el.value || '').trim();
      const err = test(val) ? msg : '';
      this._applyFieldState(el, err);
      if (err) valid = false;
    });

    // Image check
    const imageHidden = document.getElementById('product-image');
    const imageFile   = document.getElementById('product-image-file');
    if (imageHidden && !imageHidden.value && (!imageFile || !imageFile.files?.length)) {
      // Show warning below image group
      const grp = imageFile?.closest('.form-group');
      if (grp && !grp.querySelector('.lx-field-error')) {
        const errEl = document.createElement('p');
        errEl.className = 'lx-field-error';
        errEl.innerHTML = `<svg width="11" height="11" viewBox="0 0 24 24" fill="#C0392B"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="13" stroke="#fff" stroke-width="2.5"/><circle cx="12" cy="17" r="1.2" fill="#fff"/></svg> At least one product image is required.`;
        grp.appendChild(errEl);
      }
      valid = false;
    }
    return valid;
  },

  /** Validate review form */
  validateReview(name, rating, message) {
    const errors = [];
    if (!name.trim()) errors.push('Name is required.');
    if (!rating || rating < 1 || rating > 5) errors.push('Rating (1–5 stars) is required.');
    if (!message.trim()) errors.push('Review message cannot be empty.');
    else if (message.trim().length < 10) errors.push('Review must be at least 10 characters.');
    return errors;
  },

  /** Show spinner inside a button */
  setLoading(btn, loading, originalText) {
    if (loading) {
      btn._origText = btn.innerHTML;
      btn.innerHTML = `<span class="lx-spinner"></span>${originalText || 'Processing...'}`;
      btn.disabled = true;
    } else {
      btn.innerHTML = btn._origText || originalText || 'Submit';
      btn.disabled = false;
    }
  },

  /** Sanitize a string (strip HTML tags, trim) */
  sanitize(str) {
    return String(str).replace(/<[^>]*>/g, '').trim();
  },

  /** Validate image file type and size */
  validateImageFile(file) {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    const maxSize = 5 * 1024 * 1024; // 5 MB
    if (!allowedTypes.includes(file.type)) {
      return 'Only JPG, PNG, and WebP images are allowed.';
    }
    if (file.size > maxSize) {
      return 'Image must be smaller than 5 MB.';
    }
    return '';
  },
};
