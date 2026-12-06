import express from 'express';
import { body } from 'express-validator';
import * as categoryController from '../controllers/categoryController.js';
import { authenticateUser } from '../middleware/auth.js';

const router = express.Router();

// Validation middleware
const validateCategory = [
    body('name').trim().notEmpty().withMessage('Category name is required')
        .isLength({ max: 50 }).withMessage('Category name must be less than 50 characters'),
    body('description').optional().trim()
];

// Public routes
router.get('/', categoryController.getAllCategories);
router.get('/:id', categoryController.getCategoryById);
router.get('/:id/products', categoryController.getCategoryProducts);

// Protected routes (require authentication)
router.post('/', authenticateUser, validateCategory, categoryController.createCategory);
router.put('/:id', authenticateUser, validateCategory, categoryController.updateCategory);
router.delete('/:id', authenticateUser, categoryController.deleteCategory);

export default router; 