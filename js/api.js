// Mock API for development since Firebase credentials aren't provided yet.
// This mimics the structure of what the Firebase API would look like.

let MOCK_PRODUCTS = JSON.parse(localStorage.getItem('luxe_mock_products')) || [
  { id: '1',  name: 'Obsidian Velvet Jacket',      price: 34999,  sizes: ['S','M','L'],         category: 'Formals',  isSoldOut: false, description: 'Luxurious velvet texture with tailored silhouette.',      image: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=500&auto=format&fit=crop&q=60' },
  { id: '2',  name: 'Champagne Silk Blouse',        price: 18999,  sizes: ['S','M'],             category: 'Formals',  isSoldOut: false, description: 'Pure silk blouse with champagne finish.',                  image: 'https://images.unsplash.com/photo-1551163943-3f6a855d1153?w=500&auto=format&fit=crop&q=60' },
  { id: '3',  name: 'Midnight Tailored Trousers',   price: 24999,  sizes: ['M','L','XL'],        category: 'Formals',  isSoldOut: true,  description: 'Sharp midnight-black tailored trousers.',                 image: 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=500&auto=format&fit=crop&q=60' },
  { id: '4',  name: 'Golden Weave Knit',            price: 14999,  sizes: ['S','L'],             category: 'Casuals',  isSoldOut: false, description: 'Soft knit with golden thread weave detail.',             image: 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=500&auto=format&fit=crop&q=60' },
  { id: '5',  name: 'Onyx Evening Gown',            price: 74999,  sizes: ['S','M'],             category: 'Trending', isSoldOut: false, description: 'Elegant onyx gown for evening occasions.',               image: 'https://images.unsplash.com/photo-1566160984852-c286d9a04a62?w=500&auto=format&fit=crop&q=60' },
  { id: '6',  name: 'Cashmere Trench Coat',         price: 99999,  sizes: ['M','L','XL'],        category: 'Trending', isSoldOut: false, description: '100% cashmere trench coat, structured and elegant.',     image: 'https://images.unsplash.com/photo-1539533113208-f6df8cc8b543?w=500&auto=format&fit=crop&q=60' },
  { id: '7',  name: 'Classic Leather Loafers',      price: 29999,  sizes: ['8','9','10','11'],   category: 'Casuals',  isSoldOut: false, description: 'Hand-crafted leather loafers with cushioned sole.',       image: 'https://images.unsplash.com/photo-1533827432537-70133748f5c8?w=500&auto=format&fit=crop&q=60' },
  { id: '8',  name: 'Linen Drop-Shoulder Shirt',    price: 12999,  sizes: ['S','M','L','XL'],    category: 'Linen',    isSoldOut: false, description: 'Breathable linen shirt with relaxed drop-shoulder fit.', image: 'https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?w=500&auto=format&fit=crop&q=60' },
  { id: '9',  name: 'Linen Relaxed Trousers',       price: 9999,   sizes: ['S','M','L'],         category: 'Linen',    isSoldOut: false, description: 'Lightweight linen trousers with elasticated waist.',     image: 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=500&auto=format&fit=crop&q=60' },
  { id: '10', name: 'Linen Co-ord Set',             price: 22999,  sizes: ['S','M','L'],         category: 'Linen',    isSoldOut: false, description: 'Matching linen co-ord set, perfect for summer.',         image: 'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=500&auto=format&fit=crop&q=60' },
  { id: '11', name: 'Structured Noir Blazer',        price: 45999,  sizes: ['S','M','L'],         category: 'Formals',  isSoldOut: false, description: 'Sharp noir blazer with structured shoulders.',           image: 'https://images.unsplash.com/photo-1592312693856-3c0780447190?w=500&auto=format&fit=crop&q=60' },
  { id: '12', name: 'Cargo Utility Joggers',         price: 15999,  sizes: ['S','M','L','XL'],    category: 'Casuals',  isSoldOut: false, description: 'Multi-pocket cargo joggers for everyday casual wear.',   image: 'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=500&auto=format&fit=crop&q=60' },
  { id: '13', name: 'Cashmere V-Neck Sweater',       price: 21999,  sizes: ['M','L','XL'],        category: 'Casuals',  isSoldOut: false, description: 'Fine cashmere sweater in classic V-neck style.',         image: 'https://images.unsplash.com/photo-1620799140188-3b2a02fd9a77?w=500&auto=format&fit=crop&q=60' },
  { id: '14', name: 'Trending Oversized Hoodie',     price: 13999,  sizes: ['S','M','L','XL'],    category: 'Trending', isSoldOut: false, description: 'Viral oversized hoodie in premium fleece fabric.',       image: 'https://images.unsplash.com/photo-1556821840-3a63f15732ce?w=500&auto=format&fit=crop&q=60' },
  { id: '15', name: 'Viral Crop Co-ord Set',         price: 18999,  sizes: ['S','M','L'],         category: 'Trending', isSoldOut: false, description: 'Trending crop co-ord set featured in social media.',     image: 'https://images.unsplash.com/photo-1525507119028-ed4c629a60a3?w=500&auto=format&fit=crop&q=60' },
  { id: '16', name: 'Linen Kurta Shirt',             price: 11999,  sizes: ['S','M','L','XL'],    category: 'Linen',    isSoldOut: false, description: 'Traditional linen kurta shirt with modern cut.',         image: 'https://images.unsplash.com/photo-1596755094514-f87e32f6b717?w=500&auto=format&fit=crop&q=60' }
];

let MOCK_REVIEWS = JSON.parse(localStorage.getItem('luxe_mock_reviews')) || [
  { id: '1', name: 'Eleanor Vance', rating: 5, message: 'Absolutely stunning quality. The velvet jacket feels like a dream and fits perfectly.' },
  { id: '2', name: 'Marcus Thorne', rating: 5, message: 'Premium packaging and fast delivery. The customer service was exceptional when I had a sizing query.' },
  { id: '3', name: 'Sophia Laurent', rating: 5, message: 'I wore the Onyx Evening Gown to a gala and received compliments all night. Worth every penny.' },
  { id: '4', name: 'James Kensington', rating: 5, message: 'The attention to detail on the leather loafers is unmatched. Will definitely be purchasing again.' }
];

export const api = {
  async getProducts() {
    // Simulate network delay
    return new Promise(resolve => setTimeout(() => resolve(MOCK_PRODUCTS), 600));
  },
  
  async getTrendingProducts() {
    return new Promise(resolve => setTimeout(() => resolve(MOCK_PRODUCTS.slice(0, 10)), 600));
  },

  async getReviews() {
    return new Promise(resolve => setTimeout(() => resolve(MOCK_REVIEWS), 400));
  },

  async submitContactForm(data) {
    console.log('Contact form submitted to Firebase:', data);
    return new Promise(resolve => setTimeout(() => resolve({ success: true }), 800));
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
      heroTitle: 'Elevate<br><em>Your Style</em>',
      heroSubtitle: 'Discover our premium collection crafted for the modern individual — where timeless design meets impeccable quality.',
      offerTitle: 'Exclusive<br>Summer Sale',
      offerDesc: 'Get up to 30% off on all luxury items. A curated selection of premium pieces — limited time only.',
      shopName: 'DEMO',
      whatsapp: '1234567890',
      address: '123 Luxury Avenue, Fashion District, NY 10001',
      phone: '+1 (555) 123-4567',
      hours: 'Mon–Sat: 10AM – 8PM &nbsp;|&nbsp; Sun: Closed',
      mapEmbed: '',
      instagram: '',
      facebook: ''
    };
    const stored = JSON.parse(localStorage.getItem('luxe_settings'));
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
