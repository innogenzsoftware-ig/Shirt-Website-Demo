import { api } from './api.js';
import { store } from './store.js';

document.addEventListener('DOMContentLoaded', async () => {
  // Sticky Navbar Effect
  const navbar = document.getElementById('navbar');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      navbar.style.background = 'rgba(11, 11, 11, 0.95)';
      navbar.style.boxShadow = '0 4px 30px rgba(0, 0, 0, 0.5)';
    } else {
      navbar.style.background = 'rgba(11, 11, 11, 0.85)';
      navbar.style.boxShadow = 'none';
    }
  });

  // Load Trending Products
  const grid = document.getElementById('trending-grid');
  try {
    const products = await api.getTrendingProducts();
    renderProducts(products, grid);
  } catch (err) {
    grid.innerHTML = '<p class="loading-text" style="color: var(--color-error)">Failed to load products.</p>';
  }

  // Load Reviews
  const slider = document.getElementById('reviews-slider');
  try {
    const reviews = await api.getReviews();
    renderReviews(reviews, slider);
  } catch (err) {
    slider.innerHTML = '<p>Could not load reviews.</p>';
  }

  // Contact Form Submission
  const form = document.getElementById('contact-form');
  const statusMsg = document.getElementById('contact-status');
  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = form.querySelector('button');
      btn.textContent = 'Sending...';
      btn.disabled = true;

      const data = {
        name: document.getElementById('contact-name').value,
        email: document.getElementById('contact-email').value,
        phone: document.getElementById('contact-phone').value,
        message: document.getElementById('contact-message').value,
        timestamp: new Date().toISOString()
      };

      try {
        await api.submitContactForm(data);
        form.reset();
        statusMsg.textContent = 'Message sent successfully. We will get back to you shortly.';
        statusMsg.style.color = 'var(--color-success)';
        statusMsg.style.display = 'block';
      } catch (err) {
        statusMsg.textContent = 'Failed to send message. Please try again.';
        statusMsg.style.color = 'var(--color-error)';
        statusMsg.style.display = 'block';
      } finally {
        btn.textContent = 'Send Message';
        btn.disabled = false;
        setTimeout(() => { statusMsg.style.display = 'none'; }, 5000);
      }
    });
  }
});

function renderProducts(products, container) {
  container.innerHTML = '';
  products.forEach(p => {
    const card = document.createElement('div');
    card.className = 'product-card';
    
    // Size options HTML
    const sizeOptions = p.sizes.map(s => `<option value="${s}">${s}</option>`).join('');
    
    card.innerHTML = `
      ${p.isSoldOut ? '<div class="sold-out-badge">Sold Out</div>' : ''}
      <img src="${p.image}" alt="${p.name}" class="product-image" loading="lazy">
      <div class="product-info">
        <h3 class="product-title" title="${p.name}">${p.name}</h3>
        <div class="product-price">₹${p.price.toLocaleString('en-IN')}</div>
        <div class="product-options">
          <select class="size-selector" ${p.isSoldOut ? 'disabled' : ''}>
            ${sizeOptions}
          </select>
          <select class="quantity-selector" ${p.isSoldOut ? 'disabled' : ''}>
            <option value="1">1</option>
            <option value="2">2</option>
            <option value="3">3</option>
            <option value="4">4</option>
            <option value="5">5</option>
          </select>
        </div>
        <button class="btn btn-outline btn-full add-to-cart-btn" ${p.isSoldOut ? 'disabled' : ''}>
          ${p.isSoldOut ? 'Unavailable' : 'Add to Cart'}
        </button>
      </div>
    `;

    if (!p.isSoldOut) {
      const btn = card.querySelector('.add-to-cart-btn');
      const sizeSel = card.querySelector('.size-selector');
      const qtySel = card.querySelector('.quantity-selector');

      btn.addEventListener('click', () => {
        store.addToCart(p, sizeSel.value, parseInt(qtySel.value));
        btn.textContent = 'Added!';
        btn.style.backgroundColor = 'var(--color-success)';
        btn.style.color = 'white';
        btn.style.borderColor = 'var(--color-success)';
        setTimeout(() => {
          btn.textContent = 'Add to Cart';
          btn.style = '';
        }, 1500);
      });
    }

    container.appendChild(card);
  });
}

function renderReviews(reviews, container) {
  container.innerHTML = '';
  reviews.forEach(r => {
    const stars = '★'.repeat(r.rating) + '☆'.repeat(5 - r.rating);
    const card = document.createElement('div');
    card.className = 'review-card';
    card.innerHTML = `
      <div class="stars">${stars}</div>
      <p class="review-text">"${r.message}"</p>
      <p class="reviewer">- ${r.name}</p>
    `;
    container.appendChild(card);
  });
}
