//FILE: categories.js from backend/routes/categories.js

import express from 'express';
import { body } from 'express-validator';
import { getAllCategories, getCategoryById, createCategory, updateCategory, deleteCategory, getCategoryProducts } from '../controllers/categoryController.js';
import { authenticateAdmin } from '../middleware/auth.js';

const router = express.Router();

// Validation middleware
const validateCategory = [
    body('name').trim().notEmpty().withMessage('Category name is required')
        .isLength({ max: 50 }).withMessage('Category name must be less than 50 characters'),
    body('description').optional().trim()
];

// Public routes
router.get('/', getAllCategories);
router.get('/:id', getCategoryById);
router.get('/:id/products', getCategoryProducts);

// Protected routes (require authentication)
router.post('/', authenticateAdmin, validateCategory, createCategory);
router.put('/:id', authenticateAdmin, validateCategory, updateCategory);
router.delete('/:id', authenticateAdmin, deleteCategory);

export default router;