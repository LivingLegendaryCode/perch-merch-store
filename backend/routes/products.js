//FILE: products.js from backend/routes/products.js

import express from 'express';
import { body } from 'express-validator';
import {
    getAllProducts,
    getProductById,
    createProduct,
    updateProduct,
    deleteProduct,
    updateStock,
    getStockHistory,
    getLowStockProducts,
    reserveStock,
    releaseReservedStock
} from '../controllers/productController.js';
import { authenticateUser, authenticateAdmin } from '../middleware/auth.js';

const router = express.Router();

// Validation middleware
const validateProduct = [
    body('name').trim().notEmpty().withMessage('Product name is required'),
    body('description').trim().notEmpty().withMessage('Product description is required'),
    body('price').isFloat({ min: 0 }).withMessage('Price must be a positive number'),
    body('stock').isInt({ min: 0 }).withMessage('Stock must be a non-negative integer'),
    body('categoryId').isInt({ min: 1 }).withMessage('Valid category ID is required')
];

// Public routes
router.get('/', getAllProducts);


// Protected routes (require authentication)
router.post('/', authenticateAdmin, validateProduct, createProduct);
router.put('/:id', authenticateAdmin, validateProduct, updateProduct);
router.delete('/:id', authenticateAdmin, deleteProduct);

// Inventory management routes
router.patch('/:id/stock', authenticateAdmin, updateStock);
router.get('/:id/stock/history', authenticateAdmin, getStockHistory);
router.get('/inventory/low-stock', authenticateAdmin, getLowStockProducts);

// Stock reservation routes
router.post('/:id/stock/reserve', authenticateAdmin, reserveStock);
router.delete('/stock/reservations/:reservationId', authenticateAdmin, releaseReservedStock);

// Export the router
router.get('/:id', getProductById);
export default router;