import { store } from './store.js';

// Replace with actual shop owner WhatsApp number
const STORE_WHATSAPP_NUMBER = '1234567890'; 

document.addEventListener('DOMContentLoaded', () => {
  renderCart();
  
  document.getElementById('whatsapp-checkout').addEventListener('click', () => {
    const cart = store.getCart();
    if (cart.length === 0) {
      alert('Your cart is empty.');
      return;
    }
    
    // Get checkout details
    const name = document.getElementById('co-name').value.trim();
    const phone = document.getElementById('co-phone').value.trim();
    const address = document.getElementById('co-address').value.trim();
    const coupon = document.getElementById('co-coupon').value.trim();
    
    if (!name || !phone || !address) {
      alert('Please fill in your Name, Phone Number, and Address to proceed.');
      return;
    }
    
    const total = store.getCartTotal();
    
    // Construct WhatsApp message
    let message = `*New Order Inquiry* 🛍️\n\n`;
    
    message += `*Customer Details:*\n`;
    message += `Name: ${name}\n`;
    message += `Phone: ${phone}\n`;
    message += `Address: ${address}\n`;
    if (coupon) {
      message += `Coupon Code: ${coupon}\n`;
    }
    message += `\n*Items:*\n`;
    
    cart.forEach((item, index) => {
      message += `${index + 1}. *${item.name}*\n`;
      message += `   Size: ${item.size}\n`;
      message += `   Quantity: ${item.quantity}\n`;
      message += `   Price: ₹${(item.price * item.quantity).toLocaleString('en-IN')}\n\n`;
    });
    
    message += `*Total Amount:* ₹${total.toLocaleString('en-IN')}\n\n`;
    message += `Please confirm availability and shipping details. Thank you!`;
    
    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/${STORE_WHATSAPP_NUMBER}?text=${encodedMessage}`;
    
    window.open(whatsappUrl, '_blank');
  });
});

function renderCart() {
  const container = document.getElementById('cart-items-container');
  const cart = store.getCart();
  
  if (cart.length === 0) {
    container.innerHTML = `
      <div class="empty-cart">
        <h3>Your cart is empty</h3>
        <p style="margin: 20px 0;">Looks like you haven't added anything to your cart yet.</p>
        <a href="collection.html" class="btn btn-primary">Browse Collection</a>
      </div>
    `;
    updateSummary(0);
    return;
  }
  
  container.innerHTML = '';
  cart.forEach(item => {
    const itemEl = document.createElement('div');
    itemEl.className = 'cart-item';
    
    itemEl.innerHTML = `
      <img src="${item.image}" alt="${item.name}" class="cart-item-img">
      <div class="cart-item-details">
        <button class="remove-btn" data-id="${item.id}" data-size="${item.size}">✕ Remove</button>
        <h3 class="cart-item-title">${item.name}</h3>
        <div class="cart-item-meta">Size: ${item.size}</div>
        <div class="cart-item-price">₹${item.price.toLocaleString('en-IN')}</div>
        <div class="cart-controls">
          <button class="qty-btn dec-btn" data-id="${item.id}" data-size="${item.size}">-</button>
          <span>${item.quantity}</span>
          <button class="qty-btn inc-btn" data-id="${item.id}" data-size="${item.size}">+</button>
        </div>
      </div>
    `;
    
    container.appendChild(itemEl);
  });
  
  // Attach event listeners
  container.querySelectorAll('.remove-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      store.removeFromCart(e.target.dataset.id, e.target.dataset.size);
      renderCart();
    });
  });
  
  container.querySelectorAll('.dec-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const qtySpan = e.target.nextElementSibling;
      let qty = parseInt(qtySpan.textContent);
      if (qty > 1) {
        store.updateQuantity(e.target.dataset.id, e.target.dataset.size, qty - 1);
        renderCart();
      }
    });
  });
  
  container.querySelectorAll('.inc-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const qtySpan = e.target.previousElementSibling;
      let qty = parseInt(qtySpan.textContent);
      store.updateQuantity(e.target.dataset.id, e.target.dataset.size, qty + 1);
      renderCart();
    });
  });
  
  updateSummary(store.getCartTotal());
}

function updateSummary(total) {
  document.getElementById('summary-subtotal').textContent = `₹${total.toLocaleString('en-IN')}`;
  document.getElementById('summary-total').textContent = `₹${total.toLocaleString('en-IN')}`;
  
  const checkoutBtn = document.getElementById('whatsapp-checkout');
  if (total === 0) {
    checkoutBtn.disabled = true;
    checkoutBtn.style.opacity = '0.5';
    checkoutBtn.style.cursor = 'not-allowed';
  } else {
    checkoutBtn.disabled = false;
    checkoutBtn.style.opacity = '1';
    checkoutBtn.style.cursor = 'pointer';
  }
}
