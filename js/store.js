// Simple global state management for the cart using localStorage

export const store = {
  getCart() {
    const cart = localStorage.getItem('luxe_cart');
    return cart ? JSON.parse(cart) : [];
  },

  saveCart(cart) {
    localStorage.setItem('luxe_cart', JSON.stringify(cart));
    this.updateCartIcon();
  },

  addToCart(product, size, quantity = 1) {
    const cart = this.getCart();
    // Check if item with same id and size exists
    const existingItemIndex = cart.findIndex(item => item.id === product.id && item.size === size);
    
    if (existingItemIndex > -1) {
      cart[existingItemIndex].quantity += quantity;
    } else {
      cart.push({ ...product, size, quantity });
    }
    
    this.saveCart(cart);
  },

  removeFromCart(productId, size) {
    const cart = this.getCart();
    const newCart = cart.filter(item => !(item.id === productId && item.size === size));
    this.saveCart(newCart);
  },

  updateQuantity(productId, size, newQuantity) {
    if (newQuantity < 1) return;
    const cart = this.getCart();
    const itemIndex = cart.findIndex(item => item.id === productId && item.size === size);
    if (itemIndex > -1) {
      cart[itemIndex].quantity = newQuantity;
      this.saveCart(cart);
    }
  },

  clearCart() {
    localStorage.removeItem('luxe_cart');
    this.updateCartIcon();
  },

  getCartTotal() {
    const cart = this.getCart();
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
  },

  updateCartIcon() {
    const cart = this.getCart();
    const count = cart.reduce((acc, item) => acc + item.quantity, 0);
    const countElements = document.querySelectorAll('#cart-count');
    countElements.forEach(el => {
      el.textContent = count;
      // Add a little pop animation
      el.style.transform = 'scale(1.5)';
      setTimeout(() => el.style.transform = 'scale(1)', 200);
    });
  }
};

// Initialize cart icon on load
document.addEventListener('DOMContentLoaded', () => {
  store.updateCartIcon();
});
