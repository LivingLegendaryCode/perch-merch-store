import { Order, OrderItem, Product, User } from '../models/index.js';
import { validationResult } from 'express-validator';

// Get all orders
export const getAllOrders = async (req, res) => {
    try {
        const orders = await Order.findAll({
            include: [{
                model: OrderItem,
                include: [Product]
            }],
            order: [['createdAt', 'DESC']]
        });
        res.json({ success: true, orders });
    } catch (error) {
        console.error('Error fetching orders:', error);
        res.status(500).json({ success: false, message: 'Error fetching orders' });
    }
};

// Get order by ID
export const getOrderById = async (req, res) => {
    try {
        const order = await Order.findByPk(req.params.id, {
            include: [{
                model: OrderItem,
                include: [Product]
            }]
        });
        
        if (!order) {
            return res.status(404).json({ success: false, message: 'Order not found' });
        }
        
        res.json({ success: true, order });
    } catch (error) {
        console.error('Error fetching order:', error);
        res.status(500).json({ success: false, message: 'Error fetching order' });
    }
};

// Create new order
export const createOrder = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ success: false, errors: errors.array() });
        }

        const { customerId, items } = req.body;

        // Create order
        const order = await Order.create({
            customerId,
            userId: req.user.id,
            status: 'pending',
            createdAt: new Date(),
            updatedAt: new Date()
        });

        // Create order items
        const orderItems = await Promise.all(
            items.map(item => OrderItem.create({
                orderId: order.id,
                productId: item.productId,
                quantity: item.quantity,
                createdAt: new Date(),
                updatedAt: new Date()
            }))
        );

        res.status(201).json({ 
            success: true, 
            order: {
                ...order.toJSON(),
                items: orderItems
            }
        });
    } catch (error) {
        console.error('Error creating order:', error);
        res.status(500).json({ success: false, message: 'Error creating order' });
    }
};

// Update order
export const updateOrder = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ success: false, errors: errors.array() });
        }

        const order = await Order.findByPk(req.params.id);
        if (!order) {
            return res.status(404).json({ success: false, message: 'Order not found' });
        }

        const { status, items } = req.body;

        // Update order
        await order.update({
            status: status || order.status,
            updatedAt: new Date()
        });

        // Update order items if provided
        if (items && items.length > 0) {
            // Delete existing items
            await OrderItem.destroy({ where: { orderId: order.id } });

            // Create new items
            const orderItems = await Promise.all(
                items.map(item => OrderItem.create({
                    orderId: order.id,
                    productId: item.productId,
                    quantity: item.quantity,
                    createdAt: new Date(),
                    updatedAt: new Date()
                }))
            );

            order.items = orderItems;
        }

        res.json({ success: true, order });
    } catch (error) {
        console.error('Error updating order:', error);
        res.status(500).json({ success: false, message: 'Error updating order' });
    }
};

// Delete order
export const deleteOrder = async (req, res) => {
    try {
        const order = await Order.findByPk(req.params.id);
        if (!order) {
            return res.status(404).json({ success: false, message: 'Order not found' });
        }

        // Delete order (this will also delete associated items due to CASCADE)
        await order.destroy();

        res.json({ success: true, message: 'Order deleted successfully' });
    } catch (error) {
        console.error('Error deleting order:', error);
        res.status(500).json({ success: false, message: 'Error deleting order' });
    }
};