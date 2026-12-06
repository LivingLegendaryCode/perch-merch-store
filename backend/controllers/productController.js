import {validationResult} from 'express-validator';
import Product from '../models/Product.js';
import Category from '../models/Category.js';
import { Op } from 'sequelize';
import { inventoryService } from '../services/inventoryService.js';

// Get all products with optional filtering and pagination
export const getAllProducts = async (req, res) => {
    try {
        const {
            page = 1,
            limit = 10,
            category,
            search,
            minPrice,
            maxPrice,
            sortBy = 'createdAt',
            order = 'DESC',
            inStock = false
        } = req.query;

        const offset = (page - 1) * limit;
        const where = {};

        // Add filters
        if (category) where.categoryId = category;
        if (search) {
            where[Op.or] = [
                { name: { [Op.like]: `%${search}%` } },
                { description: { [Op.like]: `%${search}%` } }
            ];
        }
        if (minPrice) where.price = { ...where.price, [Op.gte]: minPrice };
        if (maxPrice) where.price = { ...where.price, [Op.lte]: maxPrice };
        if (inStock) where.stock = { [Op.gt]: 0 };

        const products = await Product.findAndCountAll({
            where,
            limit: parseInt(limit),
            offset: parseInt(offset),
            order: [[sortBy, order]],
            include: [{ model: Category, attributes: ['name'] }]
        });

        res.json({
            products: products.rows,
            totalPages: Math.ceil(products.count / limit),
            currentPage: parseInt(page),
            totalProducts: products.count
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Get a single product by ID
export const getProductById = async (req, res) => {
    try {
        const product = await Product.findByPk(req.params.id, {
            include: [{ model: Category, attributes: ['name'] }]
        });
        
        if (!product) {
            return res.status(404).json({ error: 'Product not found' });
        }

        // Get real-time availability
        const availability = await inventoryService.getProductAvailability(product.id);
        
        res.json({
            ...product.toJSON(),
            availability
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Create a new product
export const createProduct = async (req, res) => {
 const errors=validationResult(req);if(!errors.isEmpty())return res.status(400).json({errors:errors.array()});
    try {
        const { name, description, price, stock, categoryId, imageUrl } = req.body;
        const product = await Product.create({
            name,
            description,
            price,
            stock,
            categoryId,
            imageUrl
        });

        // Record initial stock
        // Initial stock is already set by Product.create; do not double it.

        res.status(201).json(product);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

// Update a product
export const updateProduct = async (req, res) => {
 const errors=validationResult(req);if(!errors.isEmpty())return res.status(400).json({errors:errors.array()});
    try {
        const product = await Product.findByPk(req.params.id);
        if (!product) {
            return res.status(404).json({ error: 'Product not found' });
        }
        
        const { name, description, price, stock, categoryId, imageUrl } = req.body;
        
        // If stock is being updated, record the change
        if (stock !== undefined && stock !== product.stock) {
            const adjustment = stock - product.stock;
            await inventoryService.adjustStock(
                product.id,
                adjustment,
                'Manual stock adjustment'
            );
        }

        await product.update({
            name,
            description,
            price,
            categoryId,
            imageUrl,
            ...(stock !== undefined && { stock })
        });
        
        res.json(product);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

// Delete a product
export const deleteProduct = async (req, res) => {
    try {
        const product = await Product.findByPk(req.params.id);
        if (!product) {
            return res.status(404).json({ error: 'Product not found' });
        }
        await product.destroy();
        res.json({ message: 'Product deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Update product stock
export const updateStock = async (req, res) => {
    try {
        const { id } = req.params;
        const { quantity, reason } = req.body;
        
        const updatedProduct = await inventoryService.adjustStock(id, quantity, reason || 'Manual adjustment');
        res.json(updatedProduct);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

// Get stock history
export const getStockHistory = async (req, res) => {
    try {
        const { id } = req.params;
        const { startDate, endDate } = req.query;

        const history = await inventoryService.getStockHistory(
            id,
            startDate ? new Date(startDate) : new Date(0),
            endDate ? new Date(endDate) : new Date()
        );

        res.json(history);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Get low stock products
export const getLowStockProducts = async (req, res) => {
    try {
        const { threshold } = req.query;
        const products = await inventoryService.getLowStockProducts(threshold);
        res.json(products);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Reserve stock for a product
export const reserveStock = async (req, res) => {
    try {
        const { id } = req.params;
        const { quantity, expirationMinutes } = req.body;
        
        const reservation = await inventoryService.reserveStock(
            id,
            quantity,
            expirationMinutes
        );
        
        res.json(reservation);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

// Release reserved stock
export const releaseReservedStock = async (req, res) => {
    try {
        const { reservationId } = req.params;
        await inventoryService.releaseReservedStock(reservationId);
        res.json({ message: 'Stock reservation released successfully' });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};
