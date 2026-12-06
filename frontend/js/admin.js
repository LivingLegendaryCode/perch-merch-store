// Admin Dashboard JavaScript

const API_BASE_URL = 'http://localhost:8080/api';
let currentSection = 'dashboard';

// Check authentication on page load
document.addEventListener('DOMContentLoaded', () => {
    checkAuth();
    loadDashboardData();
    setupEventListeners();
    initializeCharts();
});

// Authentication check
async function checkAuth() {
    const token = localStorage.getItem('token');
    if (!token) {
        window.location.href = '../index.html';
        return;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/auth/verify`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!response.ok) {
            throw new Error('Authentication failed');
        }
        const data = await response.json();
        if (data.role !== 'admin') {
            window.location.href = '../index.html';
        }
    } catch (error) {
        console.error('Auth error:', error);
        window.location.href = '../index.html';
    }
}

// Setup Event Listeners
function setupEventListeners() {
    // Navigation
    document.querySelectorAll('.sidebar a').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const section = e.currentTarget.getAttribute('href').substring(1);
            showSection(section);
        });
    });

    // Product Management
    document.getElementById('add-product-btn')?.addEventListener('click', showAddProductModal);
    document.getElementById('import-products-btn')?.addEventListener('click', importProducts);
    document.getElementById('export-products-btn')?.addEventListener('click', exportProducts);

    // Filters
    document.getElementById('order-status-filter')?.addEventListener('change', filterOrders);
    document.getElementById('order-date-filter')?.addEventListener('change', filterOrders);
    document.getElementById('user-search')?.addEventListener('input', filterUsers);
    document.getElementById('user-role-filter')?.addEventListener('change', filterUsers);
}

// Load Dashboard Data
async function loadDashboardData() {
    try {
        const [salesData, ordersData, customersData, productsData] = await Promise.all([
            fetch(`${API_BASE_URL}/analytics/sales`).then(res => res.json()),
            fetch(`${API_BASE_URL}/analytics/orders`).then(res => res.json()),
            fetch(`${API_BASE_URL}/analytics/customers`).then(res => res.json()),
            fetch(`${API_BASE_URL}/analytics/products`).then(res => res.json())
        ]);

        updateDashboardStats(salesData, ordersData, customersData, productsData);
        updateCharts(salesData, ordersData);
        loadRecentActivity();
    } catch (error) {
        console.error('Error loading dashboard data:', error);
        showError('Failed to load dashboard data');
    }
}

// Initialize Charts
function initializeCharts() {
    // Sales Chart
    const salesCtx = document.getElementById('sales-chart').getContext('2d');
    new Chart(salesCtx, {
        type: 'line',
        data: {
            labels: [],
            datasets: [{
                label: 'Sales',
                data: [],
                borderColor: '#007bff',
                tension: 0.1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false
        }
    });

    // Orders Chart
    const ordersCtx = document.getElementById('orders-chart').getContext('2d');
    new Chart(ordersCtx, {
        type: 'bar',
        data: {
            labels: [],
            datasets: [{
                label: 'Orders',
                data: [],
                backgroundColor: '#28a745'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false
        }
    });
}

// Update Dashboard Stats
function updateDashboardStats(salesData, ordersData, customersData, productsData) {
    document.getElementById('total-sales').textContent = salesData.total.toLocaleString('en-US');
    document.getElementById('total-orders').textContent = ordersData.total;
    document.getElementById('total-customers').textContent = customersData.total;
    document.getElementById('total-products').textContent = productsData.total;
}

// Update Charts
function updateCharts(salesData, ordersData) {
    const salesChart = Chart.getChart('sales-chart');
    const ordersChart = Chart.getChart('orders-chart');

    if (salesChart && ordersChart) {
        salesChart.data.labels = salesData.labels;
        salesChart.data.datasets[0].data = salesData.values;
        salesChart.update();

        ordersChart.data.labels = ordersData.labels;
        ordersChart.data.datasets[0].data = ordersData.values;
        ordersChart.update();
    }
}

// Load Recent Activity
async function loadRecentActivity() {
    try {
        const response = await fetch(`${API_BASE_URL}/analytics/activity`);
        const activities = await response.json();
        const activityFeed = document.getElementById('activity-feed');
        activityFeed.innerHTML = activities.map(activity => `
            <div class="activity-item">
                <p>${activity.description}</p>
                <small>${new Date(activity.timestamp).toLocaleString()}</small>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading activity:', error);
    }
}

// Show Section
function showSection(section) {
    document.querySelectorAll('.content > section').forEach(s => s.classList.add('hidden'));
    document.getElementById(section)?.classList.remove('hidden');
    currentSection = section;

    // Load section specific data
    switch (section) {
        case 'products':
            loadProducts();
            break;
        case 'orders':
            loadOrders();
            break;
        case 'users':
            loadUsers();
            break;
    }
}

// Product Management Functions
async function loadProducts() {
    try {
        const response = await fetch(`${API_BASE_URL}/products`);
        const products = await response.json();
        const productsGrid = document.getElementById('products-grid');
        productsGrid.innerHTML = products.map(product => `
            <div class="product-card">
                <img src="${product.imageUrl}" alt="${product.name}">
                <h3>${product.name}</h3>
                <p>${product.description}</p>
                <p class="price">$${product.price}</p>
                <div class="actions">
                    <button onclick="editProduct(${product.id})">Edit</button>
                    <button onclick="deleteProduct(${product.id})">Delete</button>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading products:', error);
        showError('Failed to load products');
    }
}

// Error Handling
function showError(message) {
    // Implement error notification system
    console.error(message);
} 