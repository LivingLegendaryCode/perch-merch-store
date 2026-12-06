// DOM Elements
const mainImage = document.getElementById('main-product-image');
const thumbnailContainer = document.getElementById('thumbnail-container');
const productName = document.getElementById('product-name');
const productRating = document.getElementById('product-rating');
const reviewCount = document.getElementById('review-count');
const productSku = document.getElementById('product-sku');
const productPrice = document.getElementById('product-price');
const originalPrice = document.getElementById('original-price');
const stockStatus = document.getElementById('stock-status');
const productDescription = document.getElementById('product-description');
const quantityInput = document.getElementById('quantity');
const addToCartBtn = document.getElementById('add-to-cart');
const addToWishlistBtn = document.getElementById('add-to-wishlist');
const relatedProducts = document.getElementById('related-products');
const reviewsContainer = document.getElementById('reviews-container');
const writeReviewBtn = document.getElementById('write-review');
const reviewModal = document.getElementById('review-modal');
const reviewForm = document.getElementById('review-form');
const zoomBtn = document.querySelector('.zoom-btn');
const zoomModal = document.getElementById('zoom-modal');
const zoomedImage = document.getElementById('zoomed-image');
const closeModalBtns = document.querySelectorAll('.close-modal');
const overlay = document.getElementById('overlay');

// State
let product = null;
let reviews = [];
let relatedProductsList = [];

// Constants
const API_URL = '/api';

// Initialize
async function init() {
    const productId = new URLSearchParams(window.location.search).get('id');
    if (!productId) {
        window.location.href = '/';
        return;
    }

    try {
        await Promise.all([
            fetchProduct(productId),
            fetchReviews(productId),
            fetchRelatedProducts(productId)
        ]);

        setupEventListeners();
        updateUI();
    } catch (error) {
        console.error('Error initializing product page:', error);
        showNotification('Error loading product details', 'error');
    }
}

// API Calls
async function fetchProduct(productId) {
    try {
        const response = await fetch(`${API_URL}/products/${productId}`);
        product = await response.json();
    } catch (error) {
        console.error('Error fetching product:', error);
        throw error;
    }
}

async function fetchReviews(productId) {
    try {
        const response = await fetch(`${API_URL}/products/${productId}/reviews`);
        reviews = await response.json();
    } catch (error) {
        console.error('Error fetching reviews:', error);
        throw error;
    }
}

async function fetchRelatedProducts(productId) {
    try {
        const response = await fetch(`${API_URL}/products/${productId}/related`);
        relatedProductsList = await response.json();
    } catch (error) {
        console.error('Error fetching related products:', error);
        throw error;
    }
}

// Event Listeners
function setupEventListeners() {
    // Quantity controls
    document.querySelector('.quantity-btn.minus').addEventListener('click', decreaseQuantity);
    document.querySelector('.quantity-btn.plus').addEventListener('click', increaseQuantity);
    quantityInput.addEventListener('change', validateQuantity);

    // Product actions
    addToCartBtn.addEventListener('click', handleAddToCart);
    addToWishlistBtn.addEventListener('click', handleAddToWishlist);

    // Reviews
    writeReviewBtn.addEventListener('click', () => toggleModal(reviewModal));
    reviewForm.addEventListener('submit', handleReviewSubmit);

    // Image zoom
    zoomBtn.addEventListener('click', () => {
        zoomedImage.src = mainImage.src;
        toggleModal(zoomModal);
    });

    // Tabs
    const tabButtons = document.querySelectorAll('.tab-btn');
    tabButtons.forEach(button => {
        button.addEventListener('click', () => switchTab(button.dataset.tab));
    });

    // Close modals
    closeModalBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const modal = btn.closest('.modal');
            toggleModal(modal);
        });
    });

    // Rating input
    const ratingStars = document.querySelectorAll('.stars-input i');
    ratingStars.forEach(star => {
        star.addEventListener('click', () => handleRatingClick(star));
    });
}

// UI Updates
function updateUI() {
    if (!product) return;

    // Update main product info
    document.title = `${product.name} - Perch Merch`;
    productName.textContent = product.name;
    productSku.textContent = product.sku;
    productPrice.textContent = `$${product.price.toFixed(2)}`;
    if (product.originalPrice) {
        originalPrice.textContent = `$${product.originalPrice.toFixed(2)}`;
        originalPrice.style.display = 'inline';
    }
    productDescription.innerHTML = product.description;

    // Update stock status
    updateStockStatus();

    // Update images
    mainImage.src = product.imageUrl;
    mainImage.alt = product.name;
    renderThumbnails();

    // Update breadcrumb
    document.getElementById('category-breadcrumb').textContent = product.category.name;
    document.getElementById('product-breadcrumb').textContent = product.name;

    // Render related products
    renderRelatedProducts();

    // Render reviews
    renderReviews();
}

function updateStockStatus() {
    const status = getStockStatus();
    stockStatus.className = `stock-status ${status.class}`;
    stockStatus.textContent = status.text;
}

function getStockStatus() {
    if (product.stock <= 0) {
        return { text: 'Out of Stock', class: 'out-of-stock' };
    }
    if (product.stock <= 5) {
        return { text: `Low Stock (${product.stock} left)`, class: 'low-stock' };
    }
    return { text: 'In Stock', class: 'in-stock' };
}

function renderThumbnails() {
    if (!product.images || !product.images.length) return;

    thumbnailContainer.innerHTML = product.images.map(image => `
        <img src="${image}" alt="${product.name}" 
             onclick="updateMainImage('${image}')"
             class="${image === mainImage.src ? 'active' : ''}">
    `).join('');
}

function renderRelatedProducts() {
    relatedProducts.innerHTML = relatedProductsList.map(product => `
        <div class="product-card">
            <img src="${product.imageUrl}" alt="${product.name}">
            <h3>${product.name}</h3>
            <p class="price">$${product.price.toFixed(2)}</p>
            <button class="btn primary" onclick="navigateToProduct(${product.id})">
                View Details
            </button>
        </div>
    `).join('');
}

function renderReviews() {
    const averageRating = calculateAverageRating();
    document.getElementById('average-rating').textContent = averageRating.toFixed(1);
    document.getElementById('total-reviews').textContent = `(${reviews.length} reviews)`;
    reviewCount.textContent = `(${reviews.length})`;

    reviewsContainer.innerHTML = reviews.map(review => `
        <div class="review">
            <div class="review-header">
                <div class="review-meta">
                    <h4>${review.title}</h4>
                    <div class="stars">
                        ${getStarIcons(review.rating)}
                    </div>
                    <span class="review-date">
                        ${new Date(review.createdAt).toLocaleDateString()}
                    </span>
                </div>
                <div class="reviewer">
                    by ${review.customerName}
                </div>
            </div>
            <p class="review-text">${review.text}</p>
        </div>
    `).join('');
}

// Utility Functions
function calculateAverageRating() {
    if (!reviews.length) return 0;
    const sum = reviews.reduce((acc, review) => acc + review.rating, 0);
    return sum / reviews.length;
}

function getStarIcons(rating) {
    return Array(5).fill('').map((_, index) => `
        <i class="${index < rating ? 'fas' : 'far'} fa-star"></i>
    `).join('');
}

function updateMainImage(src) {
    mainImage.src = src;
    thumbnailContainer.querySelectorAll('img').forEach(img => {
        img.classList.toggle('active', img.src === src);
    });
}

// Event Handlers
function decreaseQuantity() {
    const newValue = Math.max(1, parseInt(quantityInput.value) - 1);
    quantityInput.value = newValue;
}

function increaseQuantity() {
    const newValue = Math.min(product.stock, parseInt(quantityInput.value) + 1);
    quantityInput.value = newValue;
}

function validateQuantity() {
    let value = parseInt(quantityInput.value);
    value = Math.max(1, Math.min(product.stock, value));
    quantityInput.value = value;
}

async function handleAddToCart() {
    if (product.stock <= 0) {
        showNotification('Product is out of stock', 'error');
        return;
    }

    try {
        const quantity = parseInt(quantityInput.value);
        const cartItem = {
            productId: product.id,
            quantity,
            price: product.price,
            name: product.name,
            imageUrl: product.imageUrl
        };

        // Add to cart logic here
        const cart = JSON.parse(localStorage.getItem('cart')) || [];
        const existingItem = cart.find(item => item.productId === product.id);

        if (existingItem) {
            existingItem.quantity += quantity;
        } else {
            cart.push(cartItem);
        }

        localStorage.setItem('cart', JSON.stringify(cart));
        updateCartCount();
        showNotification('Product added to cart', 'success');
    } catch (error) {
        console.error('Error adding to cart:', error);
        showNotification('Error adding product to cart', 'error');
    }
}

async function handleAddToWishlist() {
    try {
        const response = await fetch(`${API_URL}/wishlist`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            },
            body: JSON.stringify({ productId: product.id })
        });

        if (response.ok) {
            showNotification('Product added to wishlist', 'success');
            addToWishlistBtn.innerHTML = '<i class="fas fa-heart"></i> Added to Wishlist';
            addToWishlistBtn.disabled = true;
        } else {
            throw new Error('Failed to add to wishlist');
        }
    } catch (error) {
        console.error('Error adding to wishlist:', error);
        showNotification('Please login to add items to wishlist', 'error');
    }
}

async function handleReviewSubmit(e) {
    e.preventDefault();

    try {
        const formData = new FormData(reviewForm);
        const review = {
            productId: product.id,
            rating: parseInt(formData.get('rating')),
            title: formData.get('review-title'),
            text: formData.get('review-text')
        };

        const response = await fetch(`${API_URL}/products/${product.id}/reviews`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            },
            body: JSON.stringify(review)
        });

        if (response.ok) {
            const newReview = await response.json();
            reviews.unshift(newReview);
            renderReviews();
            toggleModal(reviewModal);
            reviewForm.reset();
            showNotification('Review submitted successfully', 'success');
        } else {
            throw new Error('Failed to submit review');
        }
    } catch (error) {
        console.error('Error submitting review:', error);
        showNotification('Please login to submit a review', 'error');
    }
}

function handleRatingClick(star) {
    const rating = parseInt(star.dataset.rating);
    const stars = document.querySelectorAll('.stars-input i');
    stars.forEach((s, index) => {
        s.className = index < rating ? 'fas fa-star' : 'far fa-star';
    });
    reviewForm.rating.value = rating;
}

// Modal Functions
function toggleModal(modal) {
    modal.classList.toggle('active');
    overlay.classList.toggle('active');
}

function switchTab(tabId) {
    const tabs = document.querySelectorAll('.tab-panel');
    const buttons = document.querySelectorAll('.tab-btn');

    tabs.forEach(tab => tab.classList.remove('active'));
    buttons.forEach(btn => btn.classList.remove('active'));

    document.getElementById(tabId).classList.add('active');
    document.querySelector(`[data-tab="${tabId}"]`).classList.add('active');
}

// Navigation
function navigateToProduct(productId) {
    window.location.href = `/pages/product.html?id=${productId}`;
}

// Cart Functions
function updateCartCount() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const count = cart.reduce((sum, item) => sum + item.quantity, 0);
    document.querySelector('.cart-count').textContent = count;
}

// Notifications
function showNotification(message, type = 'success') {
    // Implement your notification system here
    console.log(`${type}: ${message}`);
}

// Initialize the page
init(); 