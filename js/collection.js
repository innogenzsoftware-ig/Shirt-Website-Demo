import { api } from './api.js';
import { store } from './store.js';

let allProducts = [];

document.addEventListener('DOMContentLoaded', async () => {
  const grid = document.getElementById('collection-grid');
  const filterContainer = document.getElementById('category-filters');

  try {
    allProducts = await api.getProducts();
    
    // Extract unique categories
    const categories = ['All', ...new Set(allProducts.map(p => p.category))];
    
    // Render Filters
    filterContainer.innerHTML = '';
    categories.forEach(cat => {
      const btn = document.createElement('button');
      btn.className = `filter-btn ${cat === 'All' ? 'active' : ''}`;
      btn.dataset.category = cat.toLowerCase();
      btn.textContent = cat;
      
      btn.addEventListener('click', (e) => {
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
        filterProducts(e.target.dataset.category);
      });
      
      filterContainer.appendChild(btn);
    });

    // Render Initial Products
    renderProducts(allProducts, grid);
  } catch (err) {
    grid.innerHTML = '<p class="loading-text" style="color: var(--color-error)">Failed to load collection.</p>';
  }
});

function filterProducts(category) {
  const grid = document.getElementById('collection-grid');
  if (category === 'all') {
    renderProducts(allProducts, grid);
  } else {
    const filtered = allProducts.filter(p => p.category.toLowerCase() === category);
    renderProducts(filtered, grid);
  }
}

function renderProducts(products, container) {
  container.innerHTML = '';
  if (products.length === 0) {
    container.innerHTML = '<p class="loading-text">No products found in this category.</p>';
    return;
  }
  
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
