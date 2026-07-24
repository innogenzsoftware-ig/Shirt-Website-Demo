import { api } from './api.js';
import { store } from './store.js';
import { toast, validate } from './validation.js';

/* ═══════════════════════════════════════════════════
   CART.JS — Shopping cart with checkout validation
   & WhatsApp ordering
═══════════════════════════════════════════════════ */

const COUNTRY_CODE = "91";
const STORE_WHATSAPP_NUMBER = "8056787602";

function getFormattedWhatsAppNumber(raw) {
  if (!raw) return '918056787602';
  let digits = String(raw).replace(/\D/g, '');
  if (digits.startsWith('0') && digits.length === 11) {
    digits = digits.substring(1);
  }
  if (digits.length === 10) {
    digits = '91' + digits;
  }
  return digits || '918056787602';
}

document.addEventListener('DOMContentLoaded', () => {
  renderCart();
  attachCheckoutValidation();
});

// ── Live validation on checkout fields ─────────────
function attachCheckoutValidation() {
  const fields = ['co-name', 'co-phone', 'co-address'];
  fields.forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.add('form-control');

    el.addEventListener('blur', () => validateCheckoutField(el));
    el.addEventListener('input', () => {
      if (el.classList.contains('lx-invalid')) validateCheckoutField(el);
    });
  });
}

function validateCheckoutField(el) {
  const val = (el.value || '').trim();
  let err = '';
  if (!val) {
    const placeholder = el.getAttribute('placeholder') || 'This field';
    err = `${placeholder.replace(' *', '')} is required.`;
  } else if (el.id === 'co-phone') {
    const digits = val.replace(/\D/g, '');
    if (digits.length !== 10) err = 'Phone number must contain exactly 10 digits.';
  } else if (el.id === 'co-name' && val.length < 2) {
    err = 'Name must be at least 2 characters.';
  } else if (el.id === 'co-address' && val.length < 10) {
    err = 'Please enter your complete delivery address.';
  }
  validate._applyFieldState(el, err);
  return !err;
}

function validateAllCheckout() {
  const ids = ['co-name', 'co-phone', 'co-address'];
  let valid = true;
  ids.forEach(id => {
    const el = document.getElementById(id);
    if (el && !validateCheckoutField(el)) valid = false;
  });
  return valid;
}

// ── Render Cart ────────────────────────────────────
function renderCart() {
  const container = document.getElementById('cart-items-container');
  const cart      = store.getCart();

  if (cart.length === 0) {
    container.innerHTML = `
      <div class="empty-cart">
        <svg class="empty-cart-icon" width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/>
          <line x1="3" y1="6" x2="21" y2="6"/>
          <path d="M16 10a4 4 0 01-8 0"/>
        </svg>
        <h3>Your cart is empty</h3>
        <p>Browse our collection and add something you love.</p>
        <a href="collection.html" class="btn btn-primary">Browse Collection</a>
      </div>
    `;
    updateSummary(0);
    return;
  }

  // Build items HTML
  container.innerHTML = `
    <div class="cart-items-header">
      <h2>Your Items</h2>
      <button id="clear-cart-btn" style="background:none;border:none;font-size:0.78rem;color:var(--color-text-muted);cursor:pointer;font-family:var(--font-body);text-transform:uppercase;letter-spacing:0.06em;padding:4px 8px;transition:color 0.2s;">
        Clear All
      </button>
    </div>
  `;

  cart.forEach(item => {
    const itemEl = document.createElement('div');
    itemEl.className = 'cart-item';
    itemEl.innerHTML = `
      <img src="${item.image}" alt="${item.name}" class="cart-item-img"
           onerror="this.src='https://via.placeholder.com/90x110?text=IMG'">
      <div class="cart-item-details">
        <button class="remove-btn" data-id="${item.id}" data-size="${item.size}" aria-label="Remove item">
          ✕ Remove
        </button>
        <span class="cart-item-category">${item.category || ''}</span>
        <h3 class="cart-item-title" title="${item.name}">${item.name}</h3>
        <div class="cart-item-meta">Size: <strong>${item.size}</strong></div>
        <div class="cart-item-price">₹${(item.price * item.quantity).toLocaleString('en-IN')}</div>
        <div class="cart-controls">
          <button class="qty-btn dec-btn" data-id="${item.id}" data-size="${item.size}" aria-label="Decrease">−</button>
          <span class="qty-display">${item.quantity}</span>
          <button class="qty-btn inc-btn" data-id="${item.id}" data-size="${item.size}" aria-label="Increase">+</button>
        </div>
      </div>
    `;
    container.appendChild(itemEl);
  });

  // ── Clear All Button ──
  document.getElementById('clear-cart-btn')?.addEventListener('click', () => {
    if (confirm('Remove all items from your cart?')) {
      store.clearCart();
      renderCart();
      toast.info('Cart Cleared', 'All items have been removed.');
    }
  });

  // ── Remove Buttons ──
  container.querySelectorAll('.remove-btn').forEach(btn => {
    btn.addEventListener('click', e => {
      const { id, size } = e.currentTarget.dataset;
      store.removeFromCart(id, size);
      renderCart();
      toast.info('Item Removed', 'Product removed from your cart.');
    });
  });

  // ── Qty Decrease ──
  container.querySelectorAll('.dec-btn').forEach(btn => {
    btn.addEventListener('click', e => {
      const { id, size } = e.currentTarget.dataset;
      const span = e.currentTarget.nextElementSibling;
      const qty  = parseInt(span.textContent);
      if (qty > 1) {
        store.updateQuantity(id, size, qty - 1);
        renderCart();
      } else {
        toast.warning('Minimum Qty', 'Quantity cannot be less than 1. Use Remove to delete.');
      }
    });
  });

  // ── Qty Increase ──
  container.querySelectorAll('.inc-btn').forEach(btn => {
    btn.addEventListener('click', e => {
      const { id, size } = e.currentTarget.dataset;
      const span = e.currentTarget.previousElementSibling;
      const qty  = parseInt(span.textContent);
      if (qty >= 10) {
        toast.warning('Maximum Qty', 'Maximum 10 units per item allowed.');
        return;
      }
      store.updateQuantity(id, size, qty + 1);
      renderCart();
    });
  });

  updateSummary(store.getCartTotal());

  // ── WhatsApp Checkout ──
  document.getElementById('whatsapp-checkout')?.addEventListener('click', async () => {
    const cart = store.getCart();
    if (cart.length === 0) {
      toast.error('Empty Cart', 'Please add items to your cart before checking out.');
      return;
    }

    // Validate delivery details
    if (!validateAllCheckout()) {
      toast.error('Missing Details', 'Please complete all required delivery fields.');
      document.getElementById('co-name')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    const name    = validate.sanitize(document.getElementById('co-name').value);
    const phone   = validate.sanitize(document.getElementById('co-phone').value);
    const address = validate.sanitize(document.getElementById('co-address').value);
    const coupon  = validate.sanitize(document.getElementById('co-coupon').value);
    const total   = store.getCartTotal();

    // Build WhatsApp message
    let msg = `*New Order Inquiry* 🛍️\n\n`;
    msg += `*Customer Details:*\n`;
    msg += `Name: ${name}\nPhone: ${phone}\nAddress: ${address}\n`;
    if (coupon) msg += `Coupon: ${coupon}\n`;
    msg += `\n*Order Items:*\n`;
    cart.forEach((item, i) => {
      msg += `${i + 1}. *${item.name}*\n`;
      msg += `   Size: ${item.size} | Qty: ${item.quantity}\n`;
      msg += `   Price: ₹${(item.price * item.quantity).toLocaleString('en-IN')}\n\n`;
    });
    msg += `*Total: ₹${total.toLocaleString('en-IN')}*\n\n`;
    msg += `Please confirm availability and share payment details. Thank you!`;

    let targetNum = getFormattedWhatsAppNumber(STORE_WHATSAPP_NUMBER);
    try {
      const settings = await api.getSettings();
      if (settings && settings.whatsapp) {
        targetNum = getFormattedWhatsAppNumber(settings.whatsapp);
      }
    } catch (e) {
      // Fallback
    }

    const url = `https://api.whatsapp.com/send?phone=${targetNum}&text=${encodeURIComponent(msg)}`;
    window.open(url, '_blank');
    toast.success('Opening WhatsApp', 'Your order details have been prepared.');
  });
}

// ── Update Order Summary ───────────────────────────
function updateSummary(total) {
  const subtotal = document.getElementById('summary-subtotal');
  const totalEl  = document.getElementById('summary-total');
  const btn      = document.getElementById('whatsapp-checkout');

  if (subtotal) subtotal.textContent = `₹${total.toLocaleString('en-IN')}`;
  if (totalEl)  totalEl.textContent  = `₹${total.toLocaleString('en-IN')}`;

  if (btn) {
    btn.disabled       = total === 0;
    btn.style.opacity  = total === 0 ? '0.45' : '1';
    btn.style.cursor   = total === 0 ? 'not-allowed' : 'pointer';
  }
}
