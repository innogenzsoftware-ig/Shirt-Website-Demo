import { api } from './api.js';
import { store } from './store.js';
import { toast, validate } from './validation.js';

/* ═══════════════════════════════════════════════════
   INDEX.JS — Home page logic (Single Page App)
   Features: Hero Settings, Trending, Full Collection,
   Reviews, Contact form, Newsletter
═══════════════════════════════════════════════════ */

let allProducts = [];
let currentCategory = 'all';
let currentSort = 'default';

document.addEventListener('DOMContentLoaded', async () => {

  // ── Sticky Navbar ──────────────────────────────
  const navbar = document.getElementById('navbar');
  if (navbar) {
    window.addEventListener('scroll', () => {
      navbar.classList.toggle('scrolled', window.scrollY > 40);
    });
  }

  // ── Load Settings ──────────────────────────────
  try {
    const settings = await api.getSettings();
    if (settings.heroTitle) { const el = document.getElementById('hero-title'); if (el) el.innerHTML = settings.heroTitle; }
    if (settings.heroSubtitle) { const el = document.getElementById('hero-subtitle'); if (el) el.innerHTML = settings.heroSubtitle; }
    if (settings.offerTitle) { const el = document.getElementById('offer-title'); if (el) el.innerHTML = settings.offerTitle; }
    if (settings.offerDesc) { const el = document.getElementById('offer-desc'); if (el) el.innerHTML = settings.offerDesc; }
    if (settings.address) { const el = document.getElementById('store-address'); if (el) el.innerHTML = settings.address; }
    if (settings.phone) { const el = document.getElementById('store-phone'); if (el) el.innerHTML = settings.phone; }
    if (settings.hours) { const el = document.getElementById('store-hours'); if (el) el.innerHTML = settings.hours; }
    if (settings.whatsapp) {
      const waLink = document.getElementById('contact-whatsapp');
      let waDigits = settings.whatsapp.replace(/\D/g, '');
      if (waDigits.length === 10) waDigits = '91' + waDigits;
      if (waLink) waLink.href = `https://wa.me/${waDigits}`;
    }
    if (settings.instagram) {
      const instaLink = document.getElementById('contact-instagram');
      if (instaLink) instaLink.href = settings.instagram;
    }
  } catch (err) {
    console.error('Failed to load settings', err);
  }

  // ── Trending Products ──────────────────────────
  const trendingGrid = document.getElementById('trending-grid');
  if (trendingGrid) {
    trendingGrid.innerHTML = renderSkeletons(4);
    try {
      const trending = await api.getTrendingProducts();
      renderProducts(trending, trendingGrid);
    } catch (err) {
      trendingGrid.innerHTML = `<p class="loading-text" style="color:var(--color-error)">
        Failed to load trending products. Please refresh.
      </p>`;
    }
  }

  // ── Full Collection ────────────────────────────
  const collGrid        = document.getElementById('collection-grid');
  const filterContainer = document.getElementById('category-filters');
  const sortSelect      = document.getElementById('sort-select');
  const resultsCount    = document.getElementById('results-count');

  if (collGrid) {
    collGrid.innerHTML = renderSkeletons(8);
    try {
      allProducts = await api.getProducts();
      buildFilters(filterContainer);
      applyAndRenderCollection();
    } catch {
      collGrid.innerHTML = `<p class="loading-text" style="color:var(--color-error)">
        Failed to load collection. Please refresh.
      </p>`;
    }

    if (sortSelect) {
      sortSelect.addEventListener('change', () => {
        currentSort = sortSelect.value;
        applyAndRenderCollection();
      });
    }

    function buildFilters(container) {
      if (!container) return;
      const categories = ['All', ...new Set(allProducts.map(p => p.category))];
      container.innerHTML = '';
      categories.forEach(cat => {
        const btn = document.createElement('button');
        btn.className = `filter-btn${cat === 'All' ? ' active' : ''}`;
        btn.dataset.category = cat.toLowerCase();
        btn.textContent = cat;
        btn.addEventListener('click', () => {
          container.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          currentCategory = cat.toLowerCase();
          applyAndRenderCollection();
        });
        container.appendChild(btn);
      });
    }

    function applyAndRenderCollection() {
      let products = [...allProducts];

      // Category filter
      if (currentCategory !== 'all') {
        products = products.filter(p => p.category.toLowerCase() === currentCategory);
      }

      // Sort
      if (currentSort === 'price-asc')  products.sort((a, b) => a.price - b.price);
      if (currentSort === 'price-desc') products.sort((a, b) => b.price - a.price);
      if (currentSort === 'newest')     products.sort((a, b) => Number(b.id) - Number(a.id));
      if (currentSort === 'popular')    products.sort((a, b) => (!a.isSoldOut) - (!b.isSoldOut));

      if (resultsCount) resultsCount.textContent = `${products.length} product${products.length !== 1 ? 's' : ''}`;
      renderProducts(products, collGrid);
    }
  }

  // ── Reviews ────────────────────────────────────
  const slider = document.getElementById('reviews-slider');
  if (slider) {
    try {
      const reviews = await api.getReviews();
      renderReviews(reviews, slider);
    } catch {
      slider.innerHTML = '<p style="color:var(--color-text-muted)">Could not load reviews.</p>';
    }
  }

  // ── Contact Form ───────────────────────────────
  const contactForm = document.getElementById('contact-form');
  if (contactForm) {
    validate.init(contactForm);
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!validate.validateAll(contactForm)) {
        toast.error('Validation Error', 'Please fix the highlighted fields and try again.');
        return;
      }
      const submitBtn = contactForm.querySelector('button[type="submit"]');
      validate.setLoading(submitBtn, true, 'Sending...');

      const data = {
        name:      validate.sanitize(document.getElementById('contact-name').value),
        email:     validate.sanitize(document.getElementById('contact-email').value),
        service:   validate.sanitize(document.getElementById('contact-service').value),
        message:   validate.sanitize(document.getElementById('contact-message').value),
        timestamp: new Date().toISOString(),
      };

      try {
        await api.submitContactForm(data);
        const card = contactForm.closest('.contact-form-card');
        if (card) {
          card.innerHTML = `
            <div class="lx-success-overlay">
              <div class="lx-success-circle">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                  <path d="M20 6L9 17l-5-5"/>
                </svg>
              </div>
              <h3>Message Sent!</h3>
              <p>Thank you, <strong>${data.name}</strong>.<br>
              We'll respond within 24 hours.</p>
            </div>
          `;
        }
        toast.success('Message Sent!', 'We\'ll get back to you within 24 hours.');
      } catch (err) {
        toast.error('Send Failed', 'Network error. Please try again later.');
        validate.setLoading(submitBtn, false, 'Send Message');
      }
    });
  }

  // ── Newsletter Form ────────────────────────────
  const newsletterForm = document.querySelector('.newsletter-form');
  if (newsletterForm) {
    const emailInput = newsletterForm.querySelector('input[type="email"]');
    newsletterForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = (emailInput.value || '').trim();
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        emailInput.style.borderColor = 'var(--color-error)';
        emailInput.style.boxShadow = '0 0 0 3px rgba(192,57,43,0.15)';
        toast.error('Invalid Email', 'Please enter a valid email address.');
        emailInput.focus();
        return;
      }
      const subBtn = newsletterForm.querySelector('button');
      subBtn.disabled = true;
      subBtn.textContent = 'Subscribing...';
      setTimeout(() => {
        const wrapper = newsletterForm.parentElement;
        if (wrapper) {
          newsletterForm.remove();
          const successEl = document.createElement('div');
          successEl.style.cssText = 'display:flex;align-items:center;justify-content:center;gap:12px;padding:16px 0;';
          successEl.innerHTML = `
            <span style="width:44px;height:44px;border-radius:50%;background:rgba(39,174,96,0.15);
              border:2px solid #27AE60;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#27AE60" stroke-width="2.5">
                <path d="M20 6L9 17l-5-5"/>
              </svg>
            </span>
            <div>
              <p style="color:#27AE60;font-weight:700;font-size:1rem;margin:0;">You're subscribed!</p>
              <p style="color:rgba(255,255,255,0.5);font-size:0.85rem;margin:0;">
                Welcome to the LUXE Club. Check your inbox.
              </p>
            </div>
          `;
          wrapper.appendChild(successEl);
        }
        toast.success('Subscribed!', `${email} has been added to the LUXE Club.`);
      }, 800);
    });
  }
});

// ── Render Product Cards ─────────────────────────
function renderProducts(products, container) {
  container.innerHTML = '';
  if (!products.length) {
    container.innerHTML = `
      <div style="grid-column:1/-1;text-align:center;padding:80px 20px;">
        <svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="var(--color-border-dark)" stroke-width="1.5" style="margin:0 auto 20px;display:block;">
          <circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/>
        </svg>
        <p style="font-size:1.1rem;font-weight:600;color:var(--color-text);margin-bottom:8px;">No matching products found</p>
        <p style="color:var(--color-text-muted);font-size:0.9rem;">Browse our other categories.</p>
      </div>
    `;
    return;
  }
  products.forEach(p => {
    const card = document.createElement('div');
    card.className = 'product-card';
    const sizeOptions = p.sizes.map(s => `<option value="${s}">${s}</option>`).join('');
    
    card.innerHTML = `
      ${p.isSoldOut ? '<div class="sold-out-badge">Sold Out</div>' : ''}
      <img src="${p.image}" alt="${p.name}" class="product-image" loading="lazy"
           onerror="this.src='https://via.placeholder.com/400x500?text=No+Image'">
      <div class="product-info">
        <span class="product-category">${p.category}</span>
        <h3 class="product-title" title="${p.name}">${p.name}</h3>
        <div class="product-price">₹${p.price.toLocaleString('en-IN')}</div>
        <div class="product-options">
          <select class="size-selector" ${p.isSoldOut ? 'disabled' : ''} aria-label="Size">
            ${sizeOptions}
          </select>
          <select class="quantity-selector" ${p.isSoldOut ? 'disabled' : ''} aria-label="Quantity">
            <option value="1">Qty 1</option><option value="2">Qty 2</option>
            <option value="3">Qty 3</option><option value="4">Qty 4</option>
            <option value="5">Qty 5</option>
          </select>
        </div>
        <button class="add-to-cart-btn btn btn-outline btn-full" ${p.isSoldOut ? 'disabled' : ''}>
          ${p.isSoldOut ? 'Sold Out' : 'Add to Cart'}
        </button>
      </div>
    `;

    if (!p.isSoldOut) {
      const btn     = card.querySelector('.add-to-cart-btn');
      const sizeSel = card.querySelector('.size-selector');
      const qtySel  = card.querySelector('.quantity-selector');

      btn.addEventListener('click', () => {
        if (btn.disabled) return;
        if (p.isSoldOut) {
          toast.error('Unavailable', 'This product is currently sold out.');
          return;
        }
        store.addToCart(p, sizeSel.value, parseInt(qtySel.value));
        btn.innerHTML = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" style="vertical-align:middle;margin-right:4px"><path d="M20 6L9 17l-5-5"/></svg>Added!`;
        btn.style.background    = 'var(--color-success)';
        btn.style.color         = '#fff';
        btn.style.borderColor   = 'var(--color-success)';
        btn.disabled = true;
        toast.success('Added to Cart', `${p.name} · Size ${sizeSel.value} · ×${qtySel.value}`);
        setTimeout(() => {
          btn.textContent = 'Add to Cart';
          btn.style.cssText = '';
          btn.disabled = false;
        }, 1800);
      });
    }
    container.appendChild(card);
  });
}

// ── Render Reviews ────────────────────────────────
function renderReviews(reviews, container) {
  container.innerHTML = '';
  reviews.forEach(r => {
    const stars = '★'.repeat(r.rating) + '☆'.repeat(5 - r.rating);
    const card  = document.createElement('div');
    card.className = 'review-card';
    const initials = r.name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
    card.innerHTML = `
      <div class="stars">${stars}</div>
      <p class="review-text">"${validate.sanitize(r.message)}"</p>
      <div class="reviewer-info">
        <div class="reviewer-avatar">${initials}</div>
        <div>
          <span class="reviewer">${validate.sanitize(r.name)}</span>
        </div>
      </div>
    `;
    container.appendChild(card);
  });
}

// ── Skeleton Loader ───────────────────────────────
function renderSkeletons(count) {
  return Array.from({ length: count }, () => `
    <div class="product-card" style="pointer-events:none;">
      <div class="lx-skeleton" style="width:100%;aspect-ratio:3/4;"></div>
      <div class="product-info">
        <div class="lx-skeleton" style="height:12px;width:50%;margin-bottom:10px;"></div>
        <div class="lx-skeleton" style="height:20px;width:80%;margin-bottom:8px;"></div>
        <div class="lx-skeleton" style="height:16px;width:40%;margin-bottom:16px;"></div>
        <div class="lx-skeleton" style="height:42px;width:100%;"></div>
      </div>
    </div>
  `).join('');
}
