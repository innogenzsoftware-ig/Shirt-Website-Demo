import { api } from '../../js/api.js';

document.addEventListener('DOMContentLoaded', async () => {
  // Check Auth
  if (!localStorage.getItem('luxe_admin_auth')) {
    window.location.href = 'login.html';
  }

  // Logout
  document.getElementById('logout-btn').addEventListener('click', () => {
    localStorage.removeItem('luxe_admin_auth');
    window.location.href = 'login.html';
  });

  // Tab Navigation
  const navItems = document.querySelectorAll('.nav-item');
  const sections = document.querySelectorAll('.content-section');

  navItems.forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      // Remove active from all
      navItems.forEach(nav => nav.classList.remove('active'));
      sections.forEach(sec => sec.classList.remove('active'));
      
      // Add active to clicked
      e.target.classList.add('active');
      const targetId = e.target.getAttribute('data-target');
      document.getElementById(targetId).classList.add('active');
    });
  });

  // Modal logic
  const modal = document.getElementById('product-modal');
  const addBtn = document.getElementById('add-product-btn');
  const closeBtn = document.getElementById('close-modal-btn');
  const form = document.getElementById('product-form');
  const imageFileInput = document.getElementById('product-image-file');
  const imageHiddenInput = document.getElementById('product-image');
  const imagePreview = document.getElementById('current-image-preview');

  imageFileInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        imageHiddenInput.value = e.target.result;
        imagePreview.src = e.target.result;
        imagePreview.style.display = 'block';
      };
      reader.readAsDataURL(file);
    }
  });

  addBtn.onclick = (e) => {
    e.preventDefault();
    form.reset();
    document.getElementById('product-id').value = '';
    imageHiddenInput.value = '';
    imagePreview.style.display = 'none';
    document.getElementById('modal-title').textContent = 'Add Product';
    modal.classList.add('active');
  };

  closeBtn.onclick = () => {
    modal.classList.remove('active');
  };

  form.onsubmit = async (e) => {
    e.preventDefault();
    const btn = form.querySelector('button[type="submit"]');
    btn.disabled = true;
    btn.textContent = 'Saving...';
    
    const id = document.getElementById('product-id').value;
    const productData = {
      name: document.getElementById('product-name').value,
      price: parseFloat(document.getElementById('product-price').value),
      category: document.getElementById('product-category').value,
      image: document.getElementById('product-image').value || 'https://via.placeholder.com/500x750',
      sizes: document.getElementById('product-sizes').value.split(',').map(s => s.trim()),
      isSoldOut: document.getElementById('product-soldout').checked
    };

    try {
      if (id) {
        await api.updateProduct(id, productData);
      } else {
        await api.addProduct(productData);
      }
      modal.classList.remove('active');
      await loadProducts();
    } catch (err) {
      alert('Error saving product');
    } finally {
      btn.disabled = false;
      btn.textContent = 'Save';
    }
  };

  // Load Products
  const productsList = document.getElementById('admin-products-list');
  async function loadProducts() {
    try {
      const products = await api.getProducts();
      productsList.innerHTML = '';
      products.forEach(p => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td><img src="${p.image}" alt="img"></td>
          <td>${p.name}</td>
          <td>₹${p.price.toLocaleString('en-IN')}</td>
          <td>${p.category}</td>
          <td>
            <span class="status-badge ${p.isSoldOut ? 'status-sold' : 'status-active'}">
              ${p.isSoldOut ? 'Sold Out' : 'Available'}
            </span>
          </td>
          <td>
            <button class="action-btn edit-btn" data-id="${p.id}">Edit</button>
            <button class="action-btn delete delete-btn" data-id="${p.id}">Delete</button>
          </td>
        `;
        productsList.appendChild(tr);
      });

      // Bind Edit Buttons
      document.querySelectorAll('.edit-btn').forEach(btn => {
        btn.onclick = async (e) => {
          const id = e.target.dataset.id;
          const prod = products.find(p => p.id === id);
          if (prod) {
            document.getElementById('modal-title').textContent = 'Edit Product';
            document.getElementById('product-id').value = prod.id;
            document.getElementById('product-name').value = prod.name;
            document.getElementById('product-price').value = prod.price;
            document.getElementById('product-category').value = prod.category;
            document.getElementById('product-image').value = prod.image;
            document.getElementById('current-image-preview').src = prod.image;
            document.getElementById('current-image-preview').style.display = 'block';
            document.getElementById('product-image-file').value = ''; // clear file input
            document.getElementById('product-sizes').value = prod.sizes.join(', ');
            document.getElementById('product-soldout').checked = prod.isSoldOut;
            modal.classList.add('active');
          }
        };
      });

      // Bind Delete Buttons
      document.querySelectorAll('.delete-btn').forEach(btn => {
        btn.onclick = async (e) => {
          if (confirm('Are you sure you want to delete this product?')) {
            await api.deleteProduct(e.target.dataset.id);
            await loadProducts();
          }
        };
      });

    } catch (err) {
      productsList.innerHTML = '<tr><td colspan="6">Error loading products</td></tr>';
    }
  }

  loadProducts();

  // Load Reviews
  const reviewsList = document.getElementById('admin-reviews-list');
  try {
    const reviews = await api.getReviews();
    reviewsList.innerHTML = '';
    reviews.forEach(r => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${r.name}</td>
        <td>${'★'.repeat(r.rating)}</td>
        <td>"${r.message}"</td>
        <td>
          <button class="action-btn delete" onclick="alert('Delete Review')">Delete</button>
        </td>
      `;
      reviewsList.appendChild(tr);
    });
  } catch (err) {
    reviewsList.innerHTML = '<tr><td colspan="4">Error loading reviews</td></tr>';
  }
});
