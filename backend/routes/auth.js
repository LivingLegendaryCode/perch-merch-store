// FILE: auth.js from backend/routes/auth.js

import express from 'express';
import { body } from 'express-validator';
import { login, logout } from '../controllers/authController.js';
import { authenticateUser } from '../middleware/auth.js';

const router = express.Router();

// Validation middleware
const validateLogin = [
    body('username').trim().notEmpty().withMessage('Username is required'),
    body('password').trim().notEmpty().withMessage('Password is required')
];

// Auth routes
router.post('/login', validateLogin, login);
router.post('/logout', authenticateUser, logout);

export default router;