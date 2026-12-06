import { body, validationResult } from 'express-validator';

// Product validation
export const validateProduct = [
  body('name')
    .notEmpty().withMessage('Name is required')
    .trim()
    .escape(),
  body('description')
    .notEmpty().withMessage('Description is required')
    .trim()
    .escape(),
  body('price')
    .isFloat({ min: 0.01 }).withMessage('Price must be a positive number'),
  body('categoryId')
    .isInt().withMessage('Category ID must be an integer'),
  validateResults
];

// Customer validation
export const validateCustomer = [
  body('name')
    .notEmpty().withMessage('Name is required')
    .trim()
    .escape(),
  body('email')
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Invalid email format')
    .normalizeEmail(),
  body('password')
    .isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
    .matches(/^(?=.*\d)(?=.*[a-z])(?=.*[A-Z])/).withMessage('Password must contain at least one uppercase letter, one lowercase letter, and one number'),
  body('phone')
    .optional()
    .matches(/^\+?[\d\s-]+$/).withMessage('Invalid phone number format'),
  validateResults
];

// Order validation
export const validateOrder = [
  body('userId')
    .isInt().withMessage('User ID must be an integer'),
  body('total')
    .isFloat({ min: 0 }).withMessage('Total must be a positive number'),
  body('items')
    .isArray().withMessage('Items must be an array')
    .notEmpty().withMessage('Order must contain items'),
  body('items.*.productId')
    .isInt().withMessage('Product ID must be an integer'),
  body('items.*.quantity')
    .isInt({ min: 1 }).withMessage('Quantity must be at least 1'),
  validateResults
];

// Category validation
export const validateCategory = [
  body('name')
    .notEmpty().withMessage('Name is required')
    .trim()
    .escape(),
  body('description')
    .optional()
    .trim()
    .escape(),
  validateResults
];

// Contact form validation
export const validateContact = [
  body('name')
    .notEmpty().withMessage('Name is required')
    .trim()
    .escape(),
  body('email')
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Invalid email format')
    .normalizeEmail(),
  body('message')
    .notEmpty().withMessage('Message is required')
    .trim()
    .escape(),
  validateResults
];

// Common validation result checker
function validateResults(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ 
      status: 'error',
      errors: errors.array()
    });
  }
  next();
}