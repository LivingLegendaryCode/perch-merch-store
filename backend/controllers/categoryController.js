import Category from '../models/Category.js';
import Product from '../models/Product.js';
import { validationResult } from 'express-validator';

// Get all categories
export const getAllCategories = async (req, res, next) => {
    try {
        const categories = await Category.findAll({
            include: [{
                model: Product,
                as: 'products'
            }]
        });
        res.json(categories);
    } catch (error) {
        next(error);
    }
};

// Get category by ID
export const getCategoryById = async (req, res, next) => {
    try {
        const category = await Category.findByPk(req.params.id, {
            include: [{
                model: Product,
                as: 'products'
            }]
        });
        if (!category) {
            return res.status(404).json({ message: 'Category not found' });
        }
        res.json(category);
    } catch (error) {
        next(error);
    }
};

// Create new category
export const createCategory = async (req, res, next) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const category = await Category.create({
            name: req.body.name,
            description: req.body.description,
            created_at: new Date()
        });
        res.status(201).json(category);
    } catch (error) {
        next(error);
    }
};

// Update category
export const updateCategory = async (req, res, next) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const category = await Category.findByPk(req.params.id);
        if (!category) {
            return res.status(404).json({ message: 'Category not found' });
        }

        await category.update({
            name: req.body.name,
            description: req.body.description
        });
        res.json(category);
    } catch (error) {
        next(error);
    }
};

// Delete category
export const deleteCategory = async (req, res, next) => {
    try {
        const category = await Category.findByPk(req.params.id);
        if (!category) {
            return res.status(404).json({ message: 'Category not found' });
        }

        await category.destroy();
        res.json({ message: 'Category deleted successfully' });
    } catch (error) {
        next(error);
    }
};

// Get products by category
export const getCategoryProducts = async (req, res, next) => {
    try {
        const category = await Category.findByPk(req.params.id, {
            include: [{
                model: Product,
                as: 'products'
            }]
        });
        
        if (!category) {
            return res.status(404).json({ message: 'Category not found' });
        }
        
        res.json(category.products);
    } catch (error) {
        next(error);
    }
}; 