import { api } from '../../js/api.js';
import { toast, validate } from '../../js/validation.js';

/* ═══════════════════════════════════════════════════
   ADMIN.JS — Full admin panel with:
   • Product CRUD with validation & image preview
   • Reviews management
   • Homepage / Store settings update
   • Toast notifications replacing all alerts/confirms
   • Duplicate submission prevention
═══════════════════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', async () => {

  // ── Auth Guard ──────────────────────────────────
  if (!localStorage.getItem('luxe_admin_auth')) {
    window.location.href = 'login.html';
    return;
  }

  // ── Logout ──────────────────────────────────────
  document.getElementById('logout-btn').addEventListener('click', () => {
    localStorage.removeItem('luxe_admin_auth');
    toast.info('Logged Out', 'You have been signed out.');
    setTimeout(() => { window.location.href = 'login.html'; }, 1000);
  });

  // ── Sidebar Navigation ─────────────────────────
  document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', e => {
      e.preventDefault();
      const target = e.currentTarget.dataset.target;
      document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
      document.querySelectorAll('.content-section').forEach(s => s.classList.remove('active'));
      e.currentTarget.classList.add('active');
      document.getElementById(target)?.classList.add('active');
    });
  });

  // ── Load Settings & Pre-populate Forms ────────
  async function loadSettings() {
    try {
      const settings = await api.getSettings?.();
      if (!settings) return;

      // Homepage Form
      if (document.getElementById('hero-title-input')) {
        document.getElementById('hero-title-input').value = settings.heroTitle || '';
      }
      if (document.getElementById('hero-subtitle-input')) {
        document.getElementById('hero-subtitle-input').value = settings.heroSubtitle || '';
      }
      if (document.getElementById('offer-title-input')) {
        document.getElementById('offer-title-input').value = settings.offerTitle || '';
      }
      if (document.getElementById('offer-desc-input')) {
        document.getElementById('offer-desc-input').value = settings.offerDesc || '';
      }

      // Store Settings Form
      if (document.getElementById('settings-shopname')) {
        document.getElementById('settings-shopname').value = settings.shopName || '';
      }
      if (document.getElementById('settings-whatsapp')) {
        document.getElementById('settings-whatsapp').value = settings.whatsapp || '';
      }
      if (document.getElementById('settings-address')) {
        document.getElementById('settings-address').value = settings.address || '';
      }
      if (document.getElementById('settings-phone')) {
        document.getElementById('settings-phone').value = settings.phone || '';
      }
      if (document.getElementById('settings-hours')) {
        document.getElementById('settings-hours').value = settings.hours || '';
      }
      if (document.getElementById('settings-map')) {
        document.getElementById('settings-map').value = settings.mapEmbed || '';
      }
      if (document.getElementById('settings-instagram')) {
        document.getElementById('settings-instagram').value = settings.instagram || '';
      }
      if (document.getElementById('settings-facebook')) {
        document.getElementById('settings-facebook').value = settings.facebook || '';
      }
    } catch (err) {
      console.error('Error loading settings in admin panel:', err);
    }
  }

  await loadSettings();

  // ═══════════════════════════════════════════════
  //  PRODUCTS SECTION
  // ═══════════════════════════════════════════════
  const modal       = document.getElementById('product-modal');
  const addBtn      = document.getElementById('add-product-btn');
  const closeBtn    = document.getElementById('close-modal-btn');
  const closeBtnIcon = document.getElementById('close-modal-btn-icon');
  const productForm = document.getElementById('product-form');
  const imageFileInput  = document.getElementById('product-image-file');
  const imageHiddenInput = document.getElementById('product-image');
  const imagePreview    = document.getElementById('current-image-preview');
  const imagePreviewWrap = document.getElementById('image-preview-wrap');

  // ── Image File Handler with Validation ─────────
  imageFileInput?.addEventListener('change', e => {
    const file = e.target.files[0];
    if (!file) return;

    const err = validate.validateImageFile(file);
    if (err) {
      toast.error('Invalid Image', err);
      imageFileInput.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = ev => {
      imageHiddenInput.value = ev.target.result;
      imagePreview.src       = ev.target.result;
      imagePreview.style.display = 'block';
      // Clear image field error if shown
      const imgGrp = imageFileInput.closest('.form-group');
      imgGrp?.querySelector('.lx-field-error')?.remove();
    };
    reader.readAsDataURL(file);
  });

  // ── Open Add Modal ──────────────────────────────
  addBtn?.addEventListener('click', e => {
    e.preventDefault();
    openModal('add');
  });

  // ── Close Modal ─────────────────────────────────
  closeBtn?.addEventListener('click', () => closeModal());
  closeBtnIcon?.addEventListener('click', () => closeModal());
  modal?.addEventListener('click', e => {
    if (e.target === modal) closeModal();
  });

  // ── Keyboard: Escape closes modal ───────────────
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && modal.classList.contains('active')) closeModal();
  });

  function openModal(mode, product = null) {
    productForm.reset();
    productForm.querySelectorAll('.lx-field-error').forEach(el => el.remove());
    productForm.querySelectorAll('.form-control').forEach(el => {
      el.classList.remove('lx-valid', 'lx-invalid');
    });
    if (imagePreviewWrap) imagePreviewWrap.style.display = 'none';
    imagePreview.style.display = 'none';
    imageHiddenInput.value     = '';

    document.getElementById('modal-title').textContent = mode === 'edit' ? 'Edit Product' : 'Add Product';
    document.getElementById('product-id').value = '';

    if (mode === 'edit' && product) {
      document.getElementById('product-id').value        = product.id;
      document.getElementById('product-name').value      = product.name;
      document.getElementById('product-price').value     = product.price;
      document.getElementById('product-category').value  = product.category;
      document.getElementById('product-sizes').value     = product.sizes.join(', ');
      document.getElementById('product-soldout').checked = product.isSoldOut;
      document.getElementById('product-description').value = product.description || '';
      imageHiddenInput.value = product.image || '';
      if (product.image) {
        imagePreview.src = product.image;
        imagePreview.style.display = 'block';
        if (imagePreviewWrap) imagePreviewWrap.style.display = 'flex';
      }
    }
    modal.classList.add('active');
  }

  function closeModal() {
    modal.classList.remove('active');
  }

  // ── Product Form Submit ─────────────────────────
  productForm?.addEventListener('submit', async e => {
    e.preventDefault();

    // Validate
    if (!validate.validateProduct(productForm)) {
      toast.error('Validation Error', 'Please fix the highlighted fields before saving.');
      return;
    }

    const saveBtn = productForm.querySelector('button[type="submit"]');
    validate.setLoading(saveBtn, true, 'Saving...');

    const id = document.getElementById('product-id').value;
    const sizesRaw = document.getElementById('product-sizes').value;
    const sizes    = sizesRaw.split(',').map(s => validate.sanitize(s)).filter(Boolean);

    if (sizes.length === 0) {
      validate._applyFieldState(document.getElementById('product-sizes'), 'At least one size is required.');
      toast.error('Validation Error', 'At least one size must be entered.');
      validate.setLoading(saveBtn, false, 'Save Product');
      return;
    }

    const productData = {
      name:        validate.sanitize(document.getElementById('product-name').value),
      price:       parseFloat(document.getElementById('product-price').value),
      category:    document.getElementById('product-category').value,
      description: validate.sanitize(document.getElementById('product-description').value),
      image:       imageHiddenInput.value || 'https://via.placeholder.com/500x750?text=LUXE',
      sizes,
      isSoldOut:   document.getElementById('product-soldout').checked,
    };

    // Prevent duplicate products
    if (!id) {
      const existing = await api.getProducts();
      const duplicate = existing.find(p =>
        p.name.toLowerCase() === productData.name.toLowerCase()
      );
      if (duplicate) {
        toast.warning('Duplicate Product', `A product named "${productData.name}" already exists.`);
        validate.setLoading(saveBtn, false, 'Save Product');
        return;
      }
    }

    try {
      if (id) {
        await api.updateProduct(id, productData);
        toast.success('Product Updated', `"${productData.name}" has been updated successfully.`);
      } else {
        await api.addProduct(productData);
        toast.success('Product Added', `"${productData.name}" has been added to the collection.`);
      }
      closeModal();
      await loadProducts();
    } catch {
      toast.error('Save Failed', 'Something went wrong. Please try again.');
    } finally {
      validate.setLoading(saveBtn, false, 'Save Product');
    }
  });

  // ── Update Stats Row ────────────────────────────
  function updateStats(products) {
    const total    = products.length;
    const sold     = products.filter(p => p.isSoldOut).length;
    const avail    = total - sold;
    const cats     = new Set(products.map(p => p.category)).size;
    const elTotal  = document.getElementById('stat-total');
    const elAvail  = document.getElementById('stat-available');
    const elSold   = document.getElementById('stat-soldout');
    const elCats   = document.getElementById('stat-categories');
    if (elTotal)  elTotal.textContent  = total;
    if (elAvail)  elAvail.textContent  = avail;
    if (elSold)   elSold.textContent   = sold;
    if (elCats)   elCats.textContent   = cats;
  }

  // ── View Mode Switcher (Grid vs Table) ──────────
  let _currentViewMode = localStorage.getItem('admin_product_view') || 'grid';
  const gridContainer  = document.getElementById('admin-products-grid');
  const tableWrap      = document.getElementById('admin-products-table-wrap');
  const viewToggleBar  = document.getElementById('view-toggle-bar');

  function setViewMode(mode) {
    _currentViewMode = mode;
    localStorage.setItem('admin_product_view', mode);

    if (viewToggleBar) {
      viewToggleBar.querySelectorAll('.view-toggle-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.view === mode);
      });
    }

    if (mode === 'grid') {
      if (gridContainer) gridContainer.style.display = 'grid';
      if (tableWrap)     tableWrap.style.display     = 'none';
    } else {
      if (gridContainer) gridContainer.style.display = 'none';
      if (tableWrap)     tableWrap.style.display     = 'block';
    }
  }

  viewToggleBar?.querySelectorAll('.view-toggle-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      setViewMode(btn.dataset.view);
    });
  });

  // Apply initial view mode
  setViewMode(_currentViewMode);

  // ── Load & Render Products Table / Grid ─────────
  let _allProducts = [];

  async function loadProducts() {
    const tbody = document.getElementById('admin-products-list');
    if (tbody) {
      tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;padding:40px;color:var(--color-text-muted);">
        <span class="lx-spinner" style="border-color:rgba(0,0,0,0.12);border-top-color:var(--color-accent);width:20px;height:20px;"></span>
      </td></tr>`;
    }
    if (gridContainer) {
      gridContainer.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:40px;color:var(--color-text-muted);">
        <span class="lx-spinner" style="border-color:rgba(0,0,0,0.12);border-top-color:var(--color-accent);width:24px;height:24px;"></span>
      </div>`;
    }

    try {
      const products = await api.getProducts();
      _allProducts = products;
      updateStats(products);
      renderProductRows(products);
    } catch {
      if (tbody) tbody.innerHTML = '<tr><td colspan="7" style="color:var(--color-error);padding:20px;">Failed to load products.</td></tr>';
      if (gridContainer) gridContainer.innerHTML = '<div style="color:var(--color-error);padding:20px;">Failed to load products.</div>';
      toast.error('Load Error', 'Could not load products from the server.');
    }
  }

  function renderProductRows(products) {
    const tbody = document.getElementById('admin-products-list');
    if (tbody) tbody.innerHTML = '';
    if (gridContainer) gridContainer.innerHTML = '';

    if (!products.length) {
      const emptyHtml = `<div class="empty-state"><p>No shirts found.<br>Click "+ Add Shirt" to get started.</p></div>`;
      if (tbody) tbody.innerHTML = `<tr><td colspan="7">${emptyHtml}</td></tr>`;
      if (gridContainer) gridContainer.innerHTML = `<div style="grid-column:1/-1;">${emptyHtml}</div>`;
      return;
    }

    // Render Grid Cards & Table Rows
    products.forEach((p, index) => {
      // 1. Grid Card
      if (gridContainer) {
        const card = document.createElement('div');
        card.className = 'admin-product-card';
        card.style.animationDelay = `${Math.min(index * 0.04, 0.4)}s`;
        
        const sizeBadges = p.sizes.map(s => `<span class="size-pill">${s}</span>`).join('');
        const statusBadge = p.isSoldOut 
          ? `<span class="status-badge status-sold card-status-badge">Sold Out</span>` 
          : `<span class="status-badge status-active card-status-badge">Available</span>`;

        card.innerHTML = `
          <div class="card-img-wrap">
            <img src="${p.image}" alt="${validate.sanitize(p.name)}" loading="lazy" onerror="this.src='https://via.placeholder.com/400x500?text=LUXE'">
            ${statusBadge}
          </div>
          <div class="card-body">
            <span class="card-category-tag">${validate.sanitize(p.category)}</span>
            <h3 class="card-title">${validate.sanitize(p.name)}</h3>
            <div class="card-price-row">
              <span class="card-price">₹${p.price.toLocaleString('en-IN')}</span>
            </div>
            <div class="card-sizes-list">
              ${sizeBadges}
            </div>
            <div class="card-actions-row">
              <button type="button" class="card-btn edit-btn" data-id="${p.id}">
                <svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                Edit
              </button>
              <button type="button" class="card-btn delete-btn" data-id="${p.id}">
                <svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/></svg>
                Delete
              </button>
            </div>
          </div>
        `;
        gridContainer.appendChild(card);
      }

      // 2. Table Row
      if (tbody) {
        const tr = document.createElement('tr');
        tr.dataset.name = p.name.toLowerCase();
        tr.innerHTML = `
          <td data-label="Image"><img src="${p.image}" alt="${validate.sanitize(p.name)}" loading="lazy" onerror="this.src='https://via.placeholder.com/52x64?text=DEMO'"></td>
          <td data-label="Name">
            <strong style="font-size:0.88rem;color:var(--color-text);">${validate.sanitize(p.name)}</strong>
            ${p.description ? `<br><span style="font-size:0.76rem;color:var(--color-text-muted);line-height:1.4;">${validate.sanitize(p.description.slice(0,55))}${p.description.length>55?'…':''}</span>` : ''}
          </td>
          <td data-label="Price" style="font-weight:600;color:var(--color-text);">₹${p.price.toLocaleString('en-IN')}</td>
          <td data-label="Category" style="white-space:nowrap;">${validate.sanitize(p.category)}</td>
          <td data-label="Sizes"><span style="font-size:0.8rem;color:var(--color-text-muted);">${p.sizes.join(', ')}</span></td>
          <td data-label="Status"><span class="status-badge ${p.isSoldOut ? 'status-sold' : 'status-active'}">${p.isSoldOut ? 'Sold Out' : 'Available'}</span></td>
          <td data-label="Actions" style="white-space:nowrap;">
            <button class="action-btn edit-btn" data-id="${p.id}">Edit</button>
            <button class="action-btn delete delete-btn" data-id="${p.id}">Delete</button>
          </td>
        `;
        tbody.appendChild(tr);
      }
    });

    // Edit buttons handler (works for both Grid & Table)
    document.querySelectorAll('.edit-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const prod = _allProducts.find(p => p.id === btn.dataset.id);
        if (prod) openModal('edit', prod);
      });
    });

    // Delete buttons handler (works for both Grid & Table)
    document.querySelectorAll('.delete-btn').forEach(btn => {
      btn.addEventListener('click', async () => {
        const prod = _allProducts.find(p => p.id === btn.dataset.id);
        showConfirm(
          `Delete "${prod?.name}"?`,
          'This action cannot be undone.',
          async () => {
            try {
              await api.deleteProduct(btn.dataset.id);
              toast.success('Product Deleted', `"${prod?.name}" has been removed.`);
              await loadProducts();
            } catch {
              toast.error('Delete Failed', 'Could not delete product. Please try again.');
            }
          }
        );
      });
    });
  }

  // ── Live Product Search ──────────────────────────
  document.getElementById('product-search')?.addEventListener('input', e => {
    const q = e.target.value.trim().toLowerCase();
    if (!q) { renderProductRows(_allProducts); return; }
    const filtered = _allProducts.filter(p =>
      p.name.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q)
    );
    renderProductRows(filtered);
  });

  await loadProducts();

  // ═══════════════════════════════════════════════
  //  REVIEWS SECTION
  // ═══════════════════════════════════════════════
  const reviewsList = document.getElementById('admin-reviews-list');
  async function loadReviews() {
    try {
      const reviews = await api.getReviews();
      reviewsList.innerHTML = '';

      if (!reviews.length) {
        reviewsList.innerHTML = '<tr><td colspan="4" style="text-align:center;color:var(--color-text-muted);padding:32px;">No reviews yet.</td></tr>';
        return;
      }

      reviews.forEach(r => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td data-label="Customer"><strong>${validate.sanitize(r.name)}</strong></td>
          <td data-label="Rating" style="color:var(--color-accent);font-size:1rem;">${'★'.repeat(r.rating)}${'☆'.repeat(5-r.rating)}</td>
          <td data-label="Message" style="max-width:320px;">"${validate.sanitize(r.message)}"</td>
          <td data-label="Actions"><button class="action-btn delete delete-review-btn" data-id="${r.id}">Delete</button></td>
        `;
        reviewsList.appendChild(tr);
      });

      reviewsList.querySelectorAll('.delete-review-btn').forEach(btn => {
        btn.addEventListener('click', async () => {
          showConfirm('Delete this review?', 'This cannot be undone.', async () => {
            try {
              await api.deleteReview?.(btn.dataset.id);
              toast.success('Review Deleted', 'The review has been removed.');
              await loadReviews();
            } catch {
              toast.error('Delete Failed', 'Could not delete review. Please try again.');
            }
          });
        });
      });
    } catch {
      reviewsList.innerHTML = '<tr><td colspan="4" style="color:var(--color-error)">Error loading reviews.</td></tr>';
    }
  }
  await loadReviews();

  // ── Review Submission Form ───────────────────────
  const reviewForm = document.getElementById('admin-review-form');
  if (reviewForm) {
    validate.init(reviewForm);
    reviewForm.addEventListener('submit', async e => {
      e.preventDefault();
      const name    = validate.sanitize(document.getElementById('review-name').value);
      const rating  = parseInt(document.getElementById('review-rating').value);
      const message = validate.sanitize(document.getElementById('review-message').value);

      const errors = validate.validateReview(name, rating, message);
      if (errors.length) {
        toast.error('Validation Error', errors[0]);
        return;
      }

      const submitBtn = reviewForm.querySelector('button[type="submit"]');
      validate.setLoading(submitBtn, true, 'Submitting...');

      try {
        await api.addReview?.({ name, rating, message });
        toast.success('Review Added', `Review by ${name} has been submitted.`);
        reviewForm.reset();
        await loadReviews();
      } catch {
        toast.error('Submit Failed', 'Could not submit review. Please try again.');
      } finally {
        validate.setLoading(submitBtn, false, 'Add Review');
      }
    });
  }

  // ═══════════════════════════════════════════════
  //  HOMEPAGE SETTINGS
  // ═══════════════════════════════════════════════
  const homepageForm = document.getElementById('homepage-form');
  if (homepageForm) {
    validate.init(homepageForm);
    homepageForm.addEventListener('submit', async e => {
      e.preventDefault();
      if (!validate.validateAll(homepageForm)) {
        toast.error('Validation Error', 'Please fix highlighted fields.');
        return;
      }
      const saveBtn = homepageForm.querySelector('button[type="submit"]');
      validate.setLoading(saveBtn, true, 'Saving...');
      try {
        const settings = {
          heroTitle:    validate.sanitize(document.getElementById('hero-title-input').value),
          heroSubtitle: validate.sanitize(document.getElementById('hero-subtitle-input').value),
          offerTitle:   validate.sanitize(document.getElementById('offer-title-input')?.value || ''),
          offerDesc:    validate.sanitize(document.getElementById('offer-desc-input')?.value || ''),
        };
        await api.updateSettings?.(settings);
        toast.success('Banner Updated', 'Homepage content has been saved successfully.');
      } catch {
        toast.error('Save Failed', 'Could not save homepage settings.');
      } finally {
        validate.setLoading(saveBtn, false, 'Save Changes');
      }
    });
  }

  // ═══════════════════════════════════════════════
  //  STORE SETTINGS
  // ═══════════════════════════════════════════════
  const settingsForm = document.getElementById('settings-form');
  if (settingsForm) {
    validate.init(settingsForm);
    settingsForm.addEventListener('submit', async e => {
      e.preventDefault();
      if (!validate.validateAll(settingsForm)) {
        toast.error('Validation Error', 'Please fix highlighted fields.');
        return;
      }

      // WhatsApp number validation
      const waInput  = document.getElementById('settings-whatsapp');
      const waDigits = (waInput?.value || '').replace(/\D/g, '');
      if (waDigits.length < 10 || waDigits.length > 15) {
        validate._applyFieldState(waInput, 'Enter a valid WhatsApp number (10–15 digits).');
        toast.error('Invalid Number', 'WhatsApp number must be 10–15 digits.');
        return;
      }

      const saveBtn = settingsForm.querySelector('button[type="submit"]');
      validate.setLoading(saveBtn, true, 'Saving...');
      try {
        const settings = {
          shopName:   validate.sanitize(document.getElementById('settings-shopname').value),
          whatsapp:   waDigits,
          address:    validate.sanitize(document.getElementById('settings-address').value),
          phone:      validate.sanitize(document.getElementById('settings-phone')?.value || ''),
          hours:      validate.sanitize(document.getElementById('settings-hours')?.value || ''),
          mapEmbed:   document.getElementById('settings-map')?.value || '',
          instagram:  validate.sanitize(document.getElementById('settings-instagram')?.value || ''),
          facebook:   validate.sanitize(document.getElementById('settings-facebook')?.value || ''),
        };
        await api.updateSettings?.(settings);
        toast.success('Settings Saved', 'Store settings have been updated successfully.');
      } catch {
        toast.error('Save Failed', 'Could not save store settings. Please try again.');
      } finally {
        validate.setLoading(saveBtn, false, 'Save Settings');
      }
    });
  }

  // ═══════════════════════════════════════════════
  //  CUSTOM CONFIRM DIALOG (replaces window.confirm)
  // ═══════════════════════════════════════════════
  function showConfirm(title, message, onConfirm) {
    const existing = document.getElementById('lx-confirm-dialog');
    if (existing) existing.remove();

    const dialog = document.createElement('div');
    dialog.id    = 'lx-confirm-dialog';
    dialog.style.cssText = `
      position:fixed;inset:0;z-index:99998;
      background:rgba(26,26,26,0.72);
      display:flex;align-items:center;justify-content:center;
      backdrop-filter:blur(4px);padding:20px;
    `;
    dialog.innerHTML = `
      <div style="background:#fff;border-radius:4px;padding:36px;max-width:420px;width:100%;
                  box-shadow:0 24px 64px rgba(0,0,0,0.2);border:1px solid var(--color-border);">
        <h3 style="font-family:var(--font-display);font-size:1.25rem;margin-bottom:10px;">${title}</h3>
        <p style="color:var(--color-text-muted);font-size:0.9rem;margin-bottom:28px;">${message}</p>
        <div style="display:flex;gap:12px;justify-content:flex-end;">
          <button id="lx-confirm-cancel" class="btn btn-ghost btn-sm">Cancel</button>
          <button id="lx-confirm-ok"
            style="background:#C0392B;color:#fff;border:none;padding:10px 24px;
                   font-size:0.78rem;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;
                   cursor:pointer;border-radius:2px;font-family:var(--font-body);">
            Delete
          </button>
        </div>
      </div>
    `;
    document.body.appendChild(dialog);

    document.getElementById('lx-confirm-cancel').onclick = () => dialog.remove();
    document.getElementById('lx-confirm-ok').onclick     = async () => {
      dialog.remove();
      await onConfirm();
    };
    dialog.onclick = e => { if (e.target === dialog) dialog.remove(); };
  }
});
