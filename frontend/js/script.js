// DOM Elements
const cartBtn = document.getElementById('cart-btn');
const cartSidebar = document.getElementById('cart-sidebar');
const closeCartBtn = document.getElementById('close-cart');
const overlay = document.getElementById('overlay');
const userBtn = document.getElementById('user-btn');
const loginModal = document.getElementById('login-modal');
const themeBtn = document.getElementById('theme-btn');
const searchBtn = document.getElementById('search-btn');
const searchBar = document.querySelector('.search-bar');
const categoryFilter = document.getElementById('category-filter');
const sortFilter = document.getElementById('sort-filter');
const productsContainer = document.getElementById('products-container');
const featuredProducts = document.getElementById('featured-products');
const cartItems = document.getElementById('cart-items');
const cartTotal = document.getElementById('cart-total');
const checkoutBtn = document.getElementById('checkout-btn');
const loginForm = document.querySelector('.login-form');
const newsletterForm = document.getElementById('newsletter-form');

// State
let cart = JSON.parse(localStorage.getItem('cart')) || [];
let products = [];
let categories = [];
let currentUser = null;
let darkMode = localStorage.getItem('darkMode') === 'true';

// API URLs
const API_URL = '/api';
const ENDPOINTS = {
    products: `${API_URL}/products`,
    categories: `${API_URL}/categories`,
    login: `${API_URL}/customers/login`,
    register: `${API_URL}/customers/register`,
    newsletter: `${API_URL}/newsletter`
};

// Initialize
async function init() {
    await Promise.all([
        fetchProducts(),
        fetchCategories()
    ]);
    
    setupEventListeners();
    updateUI();
    initTheme();
}

// Event Listeners
function setupEventListeners() {
    // Cart
    cartBtn.addEventListener('click', toggleCart);
    closeCartBtn.addEventListener('click', toggleCart);
    overlay.addEventListener('click', closeAllModals);
    
    // User
    userBtn.addEventListener('click', toggleLoginModal);
    loginForm.addEventListener('submit', handleLogin);
    
    // Theme
    themeBtn.addEventListener('click', toggleTheme);
    
    // Search and Filters
    searchBtn.addEventListener('click', () => searchBar.classList.toggle('active'));
    categoryFilter.addEventListener('change', filterProducts);
    sortFilter.addEventListener('change', filterProducts);
    
    // Newsletter
    newsletterForm.addEventListener('submit', handleNewsletterSubscription);
    
    // Products
    productsContainer.addEventListener('click', handleProductClick);
    featuredProducts.addEventListener('click', handleProductClick);
    
    // Checkout
    checkoutBtn.addEventListener('click', handleCheckout);

    // Cart item events
    cartItems.addEventListener('click', handleCartItemEvents);

    // Search setup
    setupSearch();

    // Close modals on escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeAllModals();
        }
    });

    // Close modals when clicking outside
    overlay.addEventListener('click', closeAllModals);

    // Register link
    const registerLink = document.getElementById('register-link');
    if (registerLink) {
        registerLink.addEventListener('click', (e) => {
            e.preventDefault();
            showRegistrationModal();
        });
    }
}

// API Calls
async function fetchProducts() {
    try {
        const response = await fetch(ENDPOINTS.products);
        const data = await response.json();
        products = data.products;
        renderProducts();
        renderFeaturedProducts();
    } catch (error) {
        console.error('Error fetching products:', error);
        showNotification('Error loading products', 'error');
    }
}

async function fetchCategories() {
    try {
        const response = await fetch(ENDPOINTS.categories);
        categories = await response.json();
        renderCategories();
    } catch (error) {
        console.error('Error fetching categories:', error);
        showNotification('Error loading categories', 'error');
    }
}

// Render Functions
function renderProducts(filteredProducts = products) {
    productsContainer.innerHTML = filteredProducts.map(product => `
        <div class="product-card" data-id="${product.id}">
            <div class="product-image">
                <img src="${product.imageUrl || 'images/placeholder.jpg'}" alt="${product.name}">
            </div>
            <div class="product-info">
                <h3>${product.name}</h3>
                <p class="description">${product.description}</p>
                <p class="price">$${parseFloat(product.price).toFixed(2)}</p>
                <p class="stock-status ${product.stock > 0 ? 'in-stock' : 'out-of-stock'}">
                    ${product.stock > 0 ? 'In Stock' : 'Out of Stock'}
                </p>
                <button class="btn primary add-to-cart-btn" ${product.stock === 0 ? 'disabled' : ''}>
                    Add to Cart
                </button>
            </div>
        </div>
    `).join('');
}

function renderFeaturedProducts() {
    const featured = products.slice(0, 4); // Show first 4 products as featured
    featuredProducts.innerHTML = featured.map(product => `
        <div class="product-card featured" data-id="${product.id}">
            <div class="featured-badge">Featured</div>
            <div class="product-image">
                <img src="${product.imageUrl || 'images/placeholder.jpg'}" alt="${product.name}">
            </div>
            <div class="product-info">
                <h3>${product.name}</h3>
                <p class="price">$${parseFloat(product.price).toFixed(2)}</p>
                <button class="btn primary add-to-cart-btn" ${product.stock === 0 ? 'disabled' : ''}>
                    Add to Cart
                </button>
            </div>
        </div>
    `).join('');
}

function renderCategories() {
    categoryFilter.innerHTML = `
        <option value="">All Categories</option>
        ${categories.map(category => `
            <option value="${category.id}">${category.name}</option>
        `).join('')}
    `;
}

function renderCart() {
    if (cart.length === 0) {
        cartItems.innerHTML = '<p class="empty-cart">Your cart is empty</p>';
        cartTotal.textContent = '$0.00';
        return;
    }

    cartItems.innerHTML = cart.map(item => `
        <div class="cart-item" data-id="${item.id}">
            <img src="${item.imageUrl || 'images/placeholder.jpg'}" alt="${item.name}">
            <div class="cart-item-details">
                <h4>${item.name}</h4>
                <p>$${item.price.toFixed(2)}</p>
                <div class="quantity-controls">
                    <button class="quantity-btn minus">-</button>
                    <span class="quantity">${item.quantity}</span>
                    <button class="quantity-btn plus">+</button>
                </div>
            </div>
            <button class="remove-btn"><i class="fas fa-trash"></i></button>
        </div>
    `).join('');

    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    cartTotal.textContent = `$${total.toFixed(2)}`;
}

// Cart Functions
function toggleCart() {
    cartSidebar.classList.toggle('open');
    overlay.classList.toggle('open');
}

function addToCart(productId) {
    const product = products.find(p => p.id === parseInt(productId));
    if (!product) return;

    const existingItem = cart.find(item => item.id === product.id);
    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({
            id: product.id,
            name: product.name,
            price: parseFloat(product.price),
            imageUrl: product.imageUrl,
            quantity: 1
        });
    }

    updateCart();
    showNotification('Product added to cart', 'success');
}

function updateCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
    renderCart();
    updateCartCount();
}

function updateCartCount() {
    const count = cart.reduce((sum, item) => sum + item.quantity, 0);
    document.querySelector('.cart-count').textContent = count;
}

// Filter Functions
function filterProducts() {
    const categoryId = categoryFilter.value;
    const sortValue = sortFilter.value;
    const searchQuery = document.querySelector('.search-bar input').value.toLowerCase();

    let filtered = [...products];

    // Category filter
    if (categoryId) {
        filtered = filtered.filter(product => product.category_id === parseInt(categoryId));
    }

    // Search filter
    if (searchQuery) {
        filtered = filtered.filter(product => 
            product.name.toLowerCase().includes(searchQuery) ||
            product.description.toLowerCase().includes(searchQuery)
        );
    }

    // Sort
    switch (sortValue) {
        case 'price-low':
            filtered.sort((a, b) => a.price - b.price);
            break;
        case 'price-high':
            filtered.sort((a, b) => b.price - a.price);
            break;
        case 'newest':
            filtered.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
            break;
        case 'popular':
            filtered.sort((a, b) => b.sales_count - a.sales_count);
            break;
    }

    renderProducts(filtered);
}

// Auth Functions
async function handleLogin(event) {
    event.preventDefault();
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    try {
        const response = await fetch(ENDPOINTS.login, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });

        if (!response.ok) throw new Error('Login failed');

        const data = await response.json();
        currentUser = data.user;
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));

        closeAllModals();
        updateUI();
        showNotification('Login successful', 'success');
    } catch (error) {
        console.error('Login error:', error);
        showNotification('Login failed', 'error');
    }
}

// Theme Functions
function toggleTheme() {
    darkMode = !darkMode;
    localStorage.setItem('darkMode', darkMode);
    document.documentElement.setAttribute('data-theme', darkMode ? 'dark' : 'light');
    themeBtn.innerHTML = darkMode ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
}

function initTheme() {
    document.documentElement.setAttribute('data-theme', darkMode ? 'dark' : 'light');
    themeBtn.innerHTML = darkMode ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
}

// UI Functions
function updateUI() {
    if (currentUser) {
        userBtn.innerHTML = `<i class="fas fa-user"></i>`;
        userBtn.title = currentUser.name;
    } else {
        userBtn.innerHTML = `<i class="fas fa-sign-in-alt"></i>`;
        userBtn.title = 'Login';
    }
}

function closeAllModals() {
    cartSidebar.classList.remove('open');
    loginModal.classList.remove('open');
    overlay.classList.remove('open');
}

function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    document.body.appendChild(notification);

    setTimeout(() => {
        notification.classList.add('fade-out');
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Event Handlers
function handleProductClick(event) {
    const productCard = event.target.closest('.product-card');
    if (!productCard) return;

    const productId = productCard.dataset.id;
    
    // If clicked on Add to Cart button
    if (event.target.classList.contains('add-to-cart-btn')) {
        event.preventDefault();
        event.stopPropagation();
        addToCart(productId);
        return;
    }

    // If clicked anywhere else on the product card, navigate to product details
    window.location.href = `/pages/product.html?id=${productId}`;
}

function handleCheckout() {
    if (cart.length === 0) {
        showNotification('Your cart is empty', 'error');
        return;
    }

    // Save cart to session storage for checkout page
    sessionStorage.setItem('checkout_cart', JSON.stringify(cart));
    window.location.href = 'checkout.html';
}

async function handleNewsletterSubscription(event) {
    event.preventDefault();
    const email = event.target.querySelector('input[type="email"]').value;

    try {
        const response = await fetch(ENDPOINTS.newsletter, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email })
        });

        if (!response.ok) throw new Error('Newsletter subscription failed');

        showNotification('Successfully subscribed to newsletter', 'success');
        event.target.reset();
    } catch (error) {
        console.error('Newsletter subscription error:', error);
        showNotification('Failed to subscribe to newsletter', 'error');
    }
}

// Auth Functions
function toggleLoginModal() {
    loginModal.classList.toggle('open');
    overlay.classList.toggle('open');
}

// Cart Item Event Handlers
function handleCartItemEvents(event) {
    const cartItem = event.target.closest('.cart-item');
    if (!cartItem) return;

    const itemId = parseInt(cartItem.dataset.id);
    const item = cart.find(item => item.id === itemId);
    if (!item) return;

    if (event.target.classList.contains('plus')) {
        item.quantity++;
        updateCart();
    } else if (event.target.classList.contains('minus')) {
        if (item.quantity > 1) {
            item.quantity--;
        } else {
            cart = cart.filter(i => i.id !== itemId);
        }
        updateCart();
    } else if (event.target.classList.contains('remove-btn') || event.target.closest('.remove-btn')) {
        cart = cart.filter(i => i.id !== itemId);
        updateCart();
    }
}

// Product Details
function showProductDetails(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    const modal = document.createElement('div');
    modal.className = 'modal product-modal open';
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h3>${product.name}</h3>
                <button class="close-btn"><i class="fas fa-times"></i></button>
            </div>
            <div class="product-details">
                <img src="${product.image || 'images/placeholder.jpg'}" alt="${product.name}">
                <div class="details">
                    <p class="price">$${product.price.toFixed(2)}</p>
                    <p class="description">${product.description || 'No description available.'}</p>
                    <div class="stock-status">
                        <span class="${product.in_stock ? 'in-stock' : 'out-of-stock'}">
                            ${product.in_stock ? 'In Stock' : 'Out of Stock'}
                        </span>
                    </div>
                    <button class="btn primary add-to-cart-btn" ${!product.in_stock ? 'disabled' : ''}>
                        Add to Cart
                    </button>
                </div>
            </div>
        </div>
    `;

    document.body.appendChild(modal);
    overlay.classList.add('open');

    const closeBtn = modal.querySelector('.close-btn');
    const addToCartBtn = modal.querySelector('.add-to-cart-btn');

    closeBtn.addEventListener('click', () => {
        modal.remove();
        overlay.classList.remove('open');
    });

    addToCartBtn.addEventListener('click', () => {
        if (product.in_stock) {
            addToCart(productId);
            modal.remove();
            overlay.classList.remove('open');
        }
    });
}

// Search functionality
function setupSearch() {
    const searchInput = document.querySelector('.search-bar input');
    const searchButton = document.querySelector('.search-bar button');

    searchInput.addEventListener('input', debounce(() => {
        filterProducts();
    }, 300));

    searchButton.addEventListener('click', (e) => {
        e.preventDefault();
        filterProducts();
    });
}

// Utility Functions
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Registration Modal
function showRegistrationModal() {
    const modal = document.createElement('div');
    modal.className = 'modal register-modal open';
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h3>Register</h3>
                <button class="close-btn"><i class="fas fa-times"></i></button>
            </div>
            <form id="register-form" class="register-form">
                <div class="form-group">
                    <label for="register-name">Name</label>
                    <input type="text" id="register-name" required>
                </div>
                <div class="form-group">
                    <label for="register-email">Email</label>
                    <input type="email" id="register-email" required>
                </div>
                <div class="form-group">
                    <label for="register-password">Password</label>
                    <input type="password" id="register-password" required>
                </div>
                <div class="form-group">
                    <label for="register-confirm-password">Confirm Password</label>
                    <input type="password" id="register-confirm-password" required>
                </div>
                <button type="submit" class="btn primary">Register</button>
                <p class="form-footer">
                    Already have an account? <a href="#" id="login-link">Login</a>
                </p>
            </form>
        </div>
    `;

    document.body.appendChild(modal);
    overlay.classList.add('open');

    const closeBtn = modal.querySelector('.close-btn');
    const loginLink = modal.querySelector('#login-link');
    const registerForm = modal.querySelector('#register-form');

    closeBtn.addEventListener('click', () => {
        modal.remove();
        overlay.classList.remove('open');
    });

    loginLink.addEventListener('click', (e) => {
        e.preventDefault();
        modal.remove();
        toggleLoginModal();
    });

    registerForm.addEventListener('submit', handleRegistration);
}

async function handleRegistration(event) {
    event.preventDefault();
    const name = document.getElementById('register-name').value;
    const email = document.getElementById('register-email').value;
    const password = document.getElementById('register-password').value;
    const confirmPassword = document.getElementById('register-confirm-password').value;

    if (password !== confirmPassword) {
        showNotification('Passwords do not match', 'error');
        return;
    }

    try {
        const response = await fetch(ENDPOINTS.register, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, email, password })
        });

        if (!response.ok) throw new Error('Registration failed');

        const data = await response.json();
        showNotification('Registration successful! Please login.', 'success');
        document.querySelector('.register-modal').remove();
        overlay.classList.remove('open');
        toggleLoginModal();
    } catch (error) {
        console.error('Registration error:', error);
        showNotification('Registration failed', 'error');
    }
}

// Initialize the app
init();