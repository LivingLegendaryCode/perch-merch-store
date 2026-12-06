import express from 'express';
import { body } from 'express-validator';
import * as authController from '../controllers/authController.js';
import { authenticateUser } from '../middleware/auth.js';

const router = express.Router();

// Validation middleware
const validateLogin = [
    body('username').trim().notEmpty().withMessage('Username is required'),
    body('password').trim().notEmpty().withMessage('Password is required')
];

const validateRegistration = [
    body('username')
        .trim()
        .notEmpty().withMessage('Username is required')
        .isLength({ min: 3 }).withMessage('Username must be at least 3 characters long'),
    body('password')
        .trim()
        .notEmpty().withMessage('Password is required')
        .isLength({ min: 6 }).withMessage('Password must be at least 6 characters long'),
    body('email')
        .trim()
        .isEmail().withMessage('Invalid email format')
];

// Public routes
router.post('/login', validateLogin, authController.login);
router.post('/register', validateRegistration, authController.register);
router.post('/logout', authController.logout);

// Protected routes
router.get('/profile', authenticateUser, authController.getProfile);
router.put('/profile', authenticateUser, validateRegistration, authController.updateProfile);
router.post('/change-password', authenticateUser, authController.changePassword);

export default router; 