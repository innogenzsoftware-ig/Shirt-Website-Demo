// API module for products, reviews, and settings management

const INITIAL_SHIRTS = [
  { id: '1',  name: 'Classic Oxford Cotton Shirt',          price: 1899, sizes: ['S','M','L','XL'], category: 'Formal Shirts',  isSoldOut: false, description: 'Premium 100% Oxford cotton shirt with crisp button-down collar.', image: 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=600&auto=format&fit=crop&q=80' },
  { id: '2',  name: 'Casual Chambray Denim Shirt',         price: 2199, sizes: ['S','M','L'],      category: 'Casual Shirts',  isSoldOut: false, description: 'Soft-washed chambray denim shirt for a timeless relaxed vibe.', image: 'https://images.unsplash.com/photo-1596755094514-f87e32f6b717?w=600&auto=format&fit=crop&q=80' },
  { id: '3',  name: 'Pure White Premium Formal Shirt',       price: 2499, sizes: ['M','L','XL'],     category: 'Formal Shirts',  isSoldOut: false, description: 'Sharp tailored white shirt with double-cuff details.', image: 'https://images.unsplash.com/photo-1620012253295-c15cc3e65df4?w=600&auto=format&fit=crop&q=80' },
  { id: '4',  name: 'Vintage Cuban Collar Linen Shirt',     price: 1999, sizes: ['S','M','L','XL'], category: 'Linen Shirts',   isSoldOut: false, description: 'Ultra-breathable linen shirt with classic open Cuban collar.', image: 'https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?w=600&auto=format&fit=crop&q=80' },
  { id: '5',  name: 'Abstract Botanical Printed Shirt',     price: 1799, sizes: ['S','M','L'],      category: 'Printed Shirts', isSoldOut: false, description: 'Vibrant graphic botanical print shirt crafted in smooth rayon fabric.', image: 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=600&auto=format&fit=crop&q=80' },
  { id: '6',  name: 'Streetwear Oversized Drop-Shoulder',   price: 2299, sizes: ['M','L','XL'],     category: 'Oversized Shirts', isSoldOut: false, description: 'Relaxed drop-shoulder oversized shirt with contemporary streetwear aesthetic.', image: 'https://images.unsplash.com/photo-1603252109303-2751441dd157?w=600&auto=format&fit=crop&q=80' },
  { id: '7',  name: 'Midnight Navy Slim-Fit Shirt',        price: 2099, sizes: ['S','M','L','XL'], category: 'Formal Shirts',  isSoldOut: false, description: 'Deep navy blue tailored slim-fit shirt made with stretch cotton blend.', image: 'https://images.unsplash.com/photo-1589310243389-96a5483213a8?w=600&auto=format&fit=crop&q=80' },
  { id: '8',  name: 'Resort Stripe Casual Linen Shirt',     price: 1899, sizes: ['S','M','L'],      category: 'Linen Shirts',   isSoldOut: false, description: 'Vertical resort stripe pattern in light linen cotton blend.', image: 'https://images.unsplash.com/photo-1578587018452-892bacefd3f2?w=600&auto=format&fit=crop&q=80' },
  { id: '9',  name: 'Retro Flannel Checked Shirt',          price: 1999, sizes: ['S','M','L','XL'], category: 'Casual Shirts',  isSoldOut: false, description: 'Cozy brushed cotton flannel shirt featuring vintage plaid check.', image: 'https://images.unsplash.com/photo-1618354691373-d851c5c3a990?w=600&auto=format&fit=crop&q=80' },
  { id: '10', name: 'Textured Corduroy Casual Shirt',       price: 2399, sizes: ['M','L','XL'],     category: 'Casual Shirts',  isSoldOut: false, description: 'Fine ribbed corduroy shirt with horn buttons and chest pockets.', image: 'https://images.unsplash.com/photo-1563630423918-b58f07336ac9?w=600&auto=format&fit=crop&q=80' },
  { id: '11', name: 'Satin Silk Evening Party Shirt',       price: 2799, sizes: ['S','M','L'],      category: 'Formal Shirts',  isSoldOut: false, description: 'Lustrous satin finish shirt perfect for evening events and celebrations.', image: 'https://images.unsplash.com/photo-1551163943-3f6a855d1153?w=600&auto=format&fit=crop&q=80' },
  { id: '12', name: 'Hawaiian Tropical Printed Shirt',      price: 1699, sizes: ['S','M','L','XL'], category: 'Printed Shirts', isSoldOut: false, description: 'Lightweight tropical palm print resort shirt for summer holidays.', image: 'https://images.unsplash.com/photo-1626497764746-6dc36546b388?w=600&auto=format&fit=crop&q=80' },
  { id: '13', name: 'Pastel Sage Green Linen Shirt',       price: 2199, sizes: ['S','M','L'],      category: 'Linen Shirts',   isSoldOut: false, description: 'Soft pastel sage green linen shirt with breathable natural feel.', image: 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=600&auto=format&fit=crop&q=80' },
  { id: '14', name: 'Monochrome Geometric Printed Shirt',  price: 1899, sizes: ['M','L','XL'],     category: 'Printed Shirts', isSoldOut: false, description: 'Modern black and white geometric art pattern printed shirt.', image: 'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?w=600&auto=format&fit=crop&q=80' },
  { id: '15', name: 'Boxy Fit Heavyweight Oversized Shirt', price: 2599, sizes: ['S','M','L','XL'], category: 'Oversized Shirts', isSoldOut: false, description: 'Heavyweight cotton drill boxy fit shirt with twin patch pockets.', image: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=600&auto=format&fit=crop&q=80' },
  { id: '16', name: 'Mandarin Collar Minimalist Shirt',     price: 1999, sizes: ['S','M','L','XL'], category: 'Casual Shirts',  isSoldOut: false, description: 'Clean band collar shirt in premium cotton poplin.', image: 'https://images.unsplash.com/photo-1596755094514-f87e32f6b717?w=600&auto=format&fit=crop&q=80' }
];

// Always load shirt products
let storedProducts = JSON.parse(localStorage.getItem('luxe_mock_products'));
if (!storedProducts || !storedProducts.some(p => p.name.toLowerCase().includes('shirt'))) {
  storedProducts = INITIAL_SHIRTS;
  localStorage.setItem('luxe_mock_products', JSON.stringify(storedProducts));
}
let MOCK_PRODUCTS = storedProducts;

let MOCK_REVIEWS = JSON.parse(localStorage.getItem('luxe_mock_reviews')) || [
  { id: '1', name: 'Eleanor Vance', rating: 5, message: 'Absolutely stunning quality. The Oxford Cotton Shirt fits like a dream and the fabric is top tier.' },
  { id: '2', name: 'Marcus Thorne', rating: 5, message: 'Fast shipping and great packaging. The Cuban collar linen shirt is lightweight and super stylish.' },
  { id: '3', name: 'Sophia Laurent', rating: 5, message: 'Wore the Satin Silk shirt to a wedding and received compliments all night. Worth every penny.' },
  { id: '4', name: 'James Kensington', rating: 5, message: 'The drop-shoulder oversized shirt has an incredible fit. Will definitely buy more.' }
];

export const api = {
  async getProducts() {
    return new Promise(resolve => setTimeout(() => resolve(MOCK_PRODUCTS), 300));
  },
  
  async getTrendingProducts() {
    return new Promise(resolve => setTimeout(() => resolve(MOCK_PRODUCTS.slice(0, 8)), 300));
  },

  async getReviews() {
    return new Promise(resolve => setTimeout(() => resolve(MOCK_REVIEWS), 300));
  },

  async submitContactForm(data) {
    console.log('Contact form submitted:', data);
    return new Promise(resolve => setTimeout(() => resolve({ success: true }), 500));
  },

  async addProduct(product) {
    product.id = Date.now().toString();
    MOCK_PRODUCTS.push(product);
    localStorage.setItem('luxe_mock_products', JSON.stringify(MOCK_PRODUCTS));
    return new Promise(resolve => setTimeout(() => resolve(product), 400));
  },
  
  async updateProduct(id, updatedData) {
    const index = MOCK_PRODUCTS.findIndex(p => p.id === id);
    if (index > -1) {
      MOCK_PRODUCTS[index] = { ...MOCK_PRODUCTS[index], ...updatedData };
      localStorage.setItem('luxe_mock_products', JSON.stringify(MOCK_PRODUCTS));
      return new Promise(resolve => setTimeout(() => resolve(MOCK_PRODUCTS[index]), 400));
    }
    throw new Error('Product not found');
  },

  async deleteProduct(id) {
    const index = MOCK_PRODUCTS.findIndex(p => p.id === id);
    if (index > -1) {
      MOCK_PRODUCTS.splice(index, 1);
      localStorage.setItem('luxe_mock_products', JSON.stringify(MOCK_PRODUCTS));
      return new Promise(resolve => setTimeout(() => resolve({ success: true }), 400));
    }
    throw new Error('Product not found');
  },

  async addReview(review) {
    review.id = Date.now().toString();
    MOCK_REVIEWS.push(review);
    localStorage.setItem('luxe_mock_reviews', JSON.stringify(MOCK_REVIEWS));
    return new Promise(resolve => setTimeout(() => resolve(review), 400));
  },

  async deleteReview(id) {
    const index = MOCK_REVIEWS.findIndex(r => r.id === id);
    if (index > -1) {
      MOCK_REVIEWS.splice(index, 1);
      localStorage.setItem('luxe_mock_reviews', JSON.stringify(MOCK_REVIEWS));
      return new Promise(resolve => setTimeout(() => resolve({ success: true }), 400));
    }
    throw new Error('Review not found');
  },

  async getSettings() {
    const defaultSettings = {
      heroTitle: 'Crafted<br><em>Premium Shirts</em>',
      heroSubtitle: 'Discover our exclusive shirt collection — meticulously tailored for comfort, modern style, and impeccable elegance.',
      offerTitle: 'Exclusive<br>Shirt Sale',
      offerDesc: 'Get up to 30% off on all luxury shirts. A curated selection of premium pieces — limited time only.',
      shopName: 'DEMO',
      whatsapp: '918056787602',
      address: '123 Luxury Avenue, Fashion District, NY 10001',
      phone: '+1 (555) 123-4567',
      hours: 'Mon–Sat: 10AM – 8PM &nbsp;|&nbsp; Sun: Closed',
      mapEmbed: '',
      instagram: '',
      facebook: ''
    };
    let stored = JSON.parse(localStorage.getItem('luxe_settings'));
    if (stored && (stored.whatsapp === '1234567890' || !stored.whatsapp)) {
      stored.whatsapp = '918056787602';
      localStorage.setItem('luxe_settings', JSON.stringify(stored));
    }
    return new Promise(resolve => setTimeout(() => resolve(stored || defaultSettings), 300));
  },

  async updateSettings(settings) {
    const existing = JSON.parse(localStorage.getItem('luxe_settings')) || {};
    const updated = { ...existing, ...settings };
    localStorage.setItem('luxe_settings', JSON.stringify(updated));
    console.log('Settings updated:', updated);
    return new Promise(resolve => setTimeout(() => resolve({ success: true }), 500));
  }
};
