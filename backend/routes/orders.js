import express from 'express';
import { body } from 'express-validator';
import {
    getAllOrders,
    getOrderById,
    createOrder,
    updateOrder,
    deleteOrder
} from '../controllers/orderController.js';
import { authenticateUser, authenticateAdmin } from '../middleware/auth.js';

const router = express.Router();

// Validation middleware
const validateOrder = [
    body('customerId').isInt().withMessage('Valid customer ID is required'),
    body('items').isArray().withMessage('Order items must be an array'),
    body('items.*.productId').isInt().withMessage('Valid product ID is required'),
    body('items.*.quantity').isInt({ min: 1 }).withMessage('Quantity must be at least 1')
];

// Public routes (if any)

// Protected routes (require authentication)
router.get('/', authenticateUser, getAllOrders);
router.get('/:id', authenticateUser, getOrderById);
router.post('/', authenticateUser, validateOrder, createOrder);

// Admin only routes
router.put('/:id', authenticateAdmin, validateOrder, updateOrder);
router.delete('/:id', authenticateAdmin, deleteOrder);

export default router;