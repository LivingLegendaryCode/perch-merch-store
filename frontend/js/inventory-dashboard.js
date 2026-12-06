// Constants
const API_URL = '/api';
const LOW_STOCK_THRESHOLD = 5;

// State
let currentPage = 1;
let totalPages = 1;
let products = [];
let categories = [];
let selectedProduct = null;

// DOM Elements
const searchInput = document.getElementById('search-inventory');
const categoryFilter = document.getElementById('category-filter');
const stockStatusFilter = document.getElementById('stock-status-filter');
const inventoryTableBody = document.getElementById('inventory-table-body');
const prevPageBtn = document.getElementById('prev-page');
const nextPageBtn = document.getElementById('next-page');
const pageInfo = document.getElementById('page-info');
const addProductBtn = document.getElementById('add-product-btn');
const refreshBtn = document.getElementById('refresh-btn');
const exportBtn = document.getElementById('export-btn');
const productModal = document.getElementById('product-modal');
const stockModal = document.getElementById('stock-modal');
const historyModal = document.getElementById('history-modal');
const overlay = document.getElementById('overlay');

// Initialize
async function init() {
    try {
        await Promise.all([
            fetchCategories(),
            fetchProducts(),
            fetchInventoryStats()
        ]);

        setupEventListeners();
        updateUI();
    } catch (error) {
        console.error('Error initializing dashboard:', error);
        showNotification('Error loading dashboard data', 'error');
    }
}

// Event Listeners
function setupEventListeners() {
    // Search and Filters
    searchInput.addEventListener('input', debounce(handleSearch, 300));
    categoryFilter.addEventListener('change', handleFilters);
    stockStatusFilter.addEventListener('change', handleFilters);

    // Pagination
    prevPageBtn.addEventListener('click', () => changePage(currentPage - 1));
    nextPageBtn.addEventListener('click', () => changePage(currentPage + 1));

    // Buttons
    addProductBtn.addEventListener('click', () => showProductModal());
    refreshBtn.addEventListener('click', refreshData);
    exportBtn.addEventListener('click', exportInventory);

    // Forms
    document.getElementById('product-form').addEventListener('submit', handleProductSubmit);
    document.getElementById('stock-form').addEventListener('submit', handleStockAdjustment);

    // Close modals
    document.querySelectorAll('.close-modal').forEach(btn => {
        btn.addEventListener('click', () => closeAllModals());
    });

    // Stock adjustment reason
    document.getElementById('adjustment-reason').addEventListener('change', (e) => {
        const otherReasonGroup = document.getElementById('other-reason-group');
        otherReasonGroup.style.display = e.target.value === 'other' ? 'block' : 'none';
    });

    // Quantity adjustment buttons
    document.getElementById('decrease-quantity').addEventListener('click', () => {
        const input = document.getElementById('adjustment-quantity');
        input.value = Math.max(0, parseInt(input.value || 0) - 1);
    });

    document.getElementById('increase-quantity').addEventListener('click', () => {
        const input = document.getElementById('adjustment-quantity');
        input.value = parseInt(input.value || 0) + 1;
    });

    // Date filters for history
    document.getElementById('apply-date-filter').addEventListener('click', () => {
        if (selectedProduct) {
            fetchStockHistory(selectedProduct.id);
        }
    });
}

// API Calls
async function fetchProducts(filters = {}) {
    try {
        const queryParams = new URLSearchParams({
            page: currentPage,
            limit: 10,
            ...filters
        });

        const response = await fetch(`${API_URL}/products?${queryParams}`);
        const data = await response.json();

        products = data.products;
        totalPages = data.totalPages;
        currentPage = data.currentPage;

        updateProductsTable();
        updatePagination();
    } catch (error) {
        console.error('Error fetching products:', error);
        showNotification('Error loading products', 'error');
    }
}

async function fetchCategories() {
    try {
        const response = await fetch(`${API_URL}/categories`);
        categories = await response.json();
        updateCategoryFilter();
    } catch (error) {
        console.error('Error fetching categories:', error);
        showNotification('Error loading categories', 'error');
    }
}

async function fetchInventoryStats() {
    try {
        const response = await fetch(`${API_URL}/products/inventory/stats`);
        const stats = await response.json();
        updateStats(stats);
    } catch (error) {
        console.error('Error fetching inventory stats:', error);
    }
}

async function fetchStockHistory(productId) {
    try {
        const startDate = document.getElementById('history-start-date').value;
        const endDate = document.getElementById('history-end-date').value;
        
        const queryParams = new URLSearchParams({
            ...(startDate && { startDate }),
            ...(endDate && { endDate })
        });

        const response = await fetch(`${API_URL}/products/${productId}/stock/history?${queryParams}`);
        const history = await response.json();
        
        renderStockHistory(history);
    } catch (error) {
        console.error('Error fetching stock history:', error);
        showNotification('Error loading stock history', 'error');
    }
}

// UI Updates
function updateProductsTable() {
    inventoryTableBody.innerHTML = products.map(product => `
        <tr>
            <td>
                <div class="product-cell">
                    <img src="${product.imageUrl || 'placeholder.jpg'}" alt="${product.name}">
                    <div>
                        <strong>${product.name}</strong>
                        <small>${product.description.substring(0, 50)}...</small>
                    </div>
                </div>
            </td>
            <td>${product.category?.name || 'Uncategorized'}</td>
            <td>${product.sku || 'N/A'}</td>
            <td>${product.stock}</td>
            <td>${product.reservedStock || 0}</td>
            <td>${product.stock - (product.reservedStock || 0)}</td>
            <td>
                <span class="stock-status ${getStockStatusClass(product.stock)}">
                    ${getStockStatusText(product.stock)}
                </span>
            </td>
            <td>
                <div class="action-buttons">
                    <button onclick="showStockModal(${product.id})" title="Adjust Stock">
                        <i class="fas fa-boxes"></i>
                    </button>
                    <button onclick="showHistoryModal(${product.id})" title="View History">
                        <i class="fas fa-history"></i>
                    </button>
                    <button onclick="showProductModal(${product.id})" title="Edit Product">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button onclick="deleteProduct(${product.id})" title="Delete Product">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
}

function updateCategoryFilter() {
    categoryFilter.innerHTML = `
        <option value="">All Categories</option>
        ${categories.map(category => `
            <option value="${category.id}">${category.name}</option>
        `).join('')}
    `;
}

function updateStats(stats) {
    document.getElementById('total-products').textContent = stats.totalProducts;
    document.getElementById('low-stock-count').textContent = stats.lowStockCount;
    document.getElementById('in-stock-count').textContent = stats.inStockCount;
    document.getElementById('pending-orders').textContent = stats.pendingOrders;

    // Update alerts
    const alertsContainer = document.getElementById('stock-alerts');
    alertsContainer.innerHTML = stats.alerts.map(alert => `
        <div class="alert-item ${alert.type === 'critical' ? 'critical' : ''}">
            <div class="alert-info">
                <i class="fas ${alert.type === 'critical' ? 'fa-exclamation-circle' : 'fa-exclamation-triangle'}"></i>
                <span>${alert.message}</span>
            </div>
            <div class="alert-actions">
                <button class="btn" onclick="showStockModal(${alert.productId})">
                    Adjust Stock
                </button>
            </div>
        </div>
    `).join('');
}

function updatePagination() {
    pageInfo.textContent = `Page ${currentPage} of ${totalPages}`;
    prevPageBtn.disabled = currentPage === 1;
    nextPageBtn.disabled = currentPage === totalPages;
}

// Modal Functions
function showProductModal(productId = null) {
    const modalTitle = document.getElementById('modal-title');
    const form = document.getElementById('product-form');
    
    if (productId) {
        selectedProduct = products.find(p => p.id === productId);
        modalTitle.textContent = 'Edit Product';
        fillProductForm(selectedProduct);
    } else {
        selectedProduct = null;
        modalTitle.textContent = 'Add Product';
        form.reset();
    }

    productModal.classList.add('active');
    overlay.classList.add('active');
}

function showStockModal(productId) {
    selectedProduct = products.find(p => p.id === productId);
    if (!selectedProduct) return;

    document.getElementById('adjustment-quantity').value = '0';
    document.getElementById('adjustment-reason').value = 'restock';
    document.getElementById('other-reason-group').style.display = 'none';

    stockModal.classList.add('active');
    overlay.classList.add('active');
}

function showHistoryModal(productId) {
    selectedProduct = products.find(p => p.id === productId);
    if (!selectedProduct) return;

    // Set default date range (last 30 days)
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 30);

    document.getElementById('history-start-date').value = startDate.toISOString().split('T')[0];
    document.getElementById('history-end-date').value = endDate.toISOString().split('T')[0];

    fetchStockHistory(productId);
    historyModal.classList.add('active');
    overlay.classList.add('active');
}

function closeAllModals() {
    document.querySelectorAll('.modal').forEach(modal => modal.classList.remove('active'));
    overlay.classList.remove('active');
    selectedProduct = null;
}

// Form Handlers
async function handleProductSubmit(e) {
    e.preventDefault();

    const formData = {
        name: document.getElementById('product-name').value,
        description: document.getElementById('product-description').value,
        price: parseFloat(document.getElementById('product-price').value),
        stock: parseInt(document.getElementById('product-stock').value),
        categoryId: parseInt(document.getElementById('product-category').value),
        sku: document.getElementById('product-sku').value,
        imageUrl: document.getElementById('product-image').value
    };

    try {
        const url = selectedProduct 
            ? `${API_URL}/products/${selectedProduct.id}`
            : `${API_URL}/products`;
        
        const response = await fetch(url, {
            method: selectedProduct ? 'PUT' : 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            },
            body: JSON.stringify(formData)
        });

        if (!response.ok) throw new Error('Failed to save product');

        closeAllModals();
        refreshData();
        showNotification(`Product ${selectedProduct ? 'updated' : 'created'} successfully`);
    } catch (error) {
        console.error('Error saving product:', error);
        showNotification('Error saving product', 'error');
    }
}

async function handleStockAdjustment(e) {
    e.preventDefault();

    const quantity = parseInt(document.getElementById('adjustment-quantity').value);
    const reason = document.getElementById('adjustment-reason').value;
    const otherReason = document.getElementById('other-reason').value;

    try {
        const response = await fetch(`${API_URL}/products/${selectedProduct.id}/stock`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            },
            body: JSON.stringify({
                quantity,
                reason: reason === 'other' ? otherReason : reason
            })
        });

        if (!response.ok) throw new Error('Failed to adjust stock');

        closeAllModals();
        refreshData();
        showNotification('Stock adjusted successfully');
    } catch (error) {
        console.error('Error adjusting stock:', error);
        showNotification('Error adjusting stock', 'error');
    }
}

// Utility Functions
function getStockStatusClass(stock) {
    if (stock <= 0) return 'out-of-stock';
    if (stock <= LOW_STOCK_THRESHOLD) return 'low-stock';
    return 'in-stock';
}

function getStockStatusText(stock) {
    if (stock <= 0) return 'Out of Stock';
    if (stock <= LOW_STOCK_THRESHOLD) return 'Low Stock';
    return 'In Stock';
}

function fillProductForm(product) {
    document.getElementById('product-name').value = product.name;
    document.getElementById('product-description').value = product.description;
    document.getElementById('product-price').value = product.price;
    document.getElementById('product-stock').value = product.stock;
    document.getElementById('product-category').value = product.categoryId;
    document.getElementById('product-sku').value = product.sku || '';
    document.getElementById('product-image').value = product.imageUrl || '';
}

function renderStockHistory(history) {
    const tbody = document.getElementById('history-table-body');
    tbody.innerHTML = history.map(entry => `
        <tr>
            <td>${new Date(entry.createdAt).toLocaleString()}</td>
            <td>${entry.adjustment > 0 ? '+' : ''}${entry.adjustment}</td>
            <td>${entry.oldQuantity}</td>
            <td>${entry.newQuantity}</td>
            <td>${entry.reason}</td>
        </tr>
    `).join('');
}

async function deleteProduct(productId) {
    if (!confirm('Are you sure you want to delete this product?')) return;

    try {
        const response = await fetch(`${API_URL}/products/${productId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            }
        });

        if (!response.ok) throw new Error('Failed to delete product');

        refreshData();
        showNotification('Product deleted successfully');
    } catch (error) {
        console.error('Error deleting product:', error);
        showNotification('Error deleting product', 'error');
    }
}

async function exportInventory() {
    try {
        const response = await fetch(`${API_URL}/products/export`, {
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            }
        });

        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `inventory-${new Date().toISOString().split('T')[0]}.csv`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        a.remove();
    } catch (error) {
        console.error('Error exporting inventory:', error);
        showNotification('Error exporting inventory', 'error');
    }
}

function refreshData() {
    fetchProducts();
    fetchInventoryStats();
}

function handleSearch() {
    const searchTerm = searchInput.value.trim();
    if (searchTerm.length >= 2 || searchTerm.length === 0) {
        currentPage = 1;
        fetchProducts({ search: searchTerm });
    }
}

function handleFilters() {
    currentPage = 1;
    fetchProducts({
        category: categoryFilter.value,
        stockStatus: stockStatusFilter.value
    });
}

function changePage(newPage) {
    if (newPage >= 1 && newPage <= totalPages) {
        currentPage = newPage;
        fetchProducts();
    }
}

function showNotification(message, type = 'success') {
    // Implement your notification system here
    console.log(`${type}: ${message}`);
}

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

// Initialize the dashboard
init();