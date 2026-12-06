import StockHistory from '../models/StockHistory.js';
import StockReservation from '../models/StockReservation.js';
import Product from '../models/Product.js';
import { Op } from 'sequelize';
import sequelize from '../config/database.js';
import { EventEmitter } from 'events';

class InventoryService {
    constructor() {
        this.eventEmitter = new EventEmitter();
        this.LOW_STOCK_THRESHOLD = 5;
        this.setupEventListeners();
    }

    setupEventListeners() {
        // Listen for low stock events
        this.eventEmitter.on('lowStock', async (product) => {
            console.log(`Low stock alert for product ${product.name}: ${product.stock} units remaining`);
            // Here you would typically:
            // 1. Send notifications to administrators
            // 2. Create restock orders
            // 3. Update product status
        });

        // Listen for out of stock events
        this.eventEmitter.on('outOfStock', async (product) => {
            console.log(`Product ${product.name} is out of stock!`);
            // Here you would typically:
            // 1. Send urgent notifications
            // 2. Update product visibility
            // 3. Trigger automatic reordering if enabled
        });
    }

    async updateStock(productId, quantity, operation = 'decrease') {
        const transaction = await sequelize.transaction();

        try {
            const product = await Product.findByPk(productId, { 
                lock: true,
                transaction 
            });

            if (!product) {
                throw new Error('Product not found');
            }

            // Calculate new stock level
            const newStock = operation === 'decrease' 
                ? product.stock - quantity 
                : product.stock + quantity;

            // Validate stock level
            if (newStock < 0) {
                throw new Error('Insufficient stock');
            }

            // Update stock
            await product.update({ stock: newStock }, { transaction });

            // Check stock levels and emit events
            if (newStock === 0) {
                this.eventEmitter.emit('outOfStock', product);
            } else if (newStock <= this.LOW_STOCK_THRESHOLD) {
                this.eventEmitter.emit('lowStock', product);
            }

            await transaction.commit();
            return product;
        } catch (error) {
            await transaction.rollback();
            throw error;
        }
    }

    async reserveStock(productId, quantity, expirationMinutes = 15) {
        const transaction = await sequelize.transaction();

        try {
            const product = await Product.findByPk(productId, { 
                lock: true,
                transaction 
            });

            if (!product || product.stock < quantity) {
                throw new Error('Insufficient stock');
            }

            // Create stock reservation
            const reservation = await StockReservation.create({
                productId,
                quantity,
                expiresAt: new Date(Date.now() + expirationMinutes * 60000)
            }, { transaction });

            // Update available stock
            await product.update({
                stock: product.stock - quantity
            }, { transaction });

            await transaction.commit();
            return reservation;
        } catch (error) {
            await transaction.rollback();
            throw error;
        }
    }

    async releaseReservedStock(reservationId) {
        const transaction = await sequelize.transaction();

        try {
            const reservation = await StockReservation.findByPk(reservationId, {
                transaction
            });

            if (!reservation) {
                throw new Error('Reservation not found');
            }

            const product = await Product.findByPk(reservation.productId, {
                lock: true,
                transaction
            });

            // Return stock to product
            await product.update({
                stock: product.stock + reservation.quantity
            }, { transaction });

            // Delete reservation
            await reservation.destroy({ transaction });

            await transaction.commit();
        } catch (error) {
            await transaction.rollback();
            throw error;
        }
    }

    async getLowStockProducts(threshold = this.LOW_STOCK_THRESHOLD) {
        return await Product.findAll({
            where: {
                stock: {
                    [Op.lte]: threshold
                }
            },
            order: [['stock', 'ASC']]
        });
    }

    async getStockHistory(productId, startDate, endDate) {
        return await StockHistory.findAll({
            where: {
                productId,
                createdAt: {
                    [Op.between]: [startDate, endDate]
                }
            },
            order: [['createdAt', 'DESC']]
        });
    }

    async adjustStock(productId, quantity, reason) {
        const transaction = await sequelize.transaction();

        try {
            const product = await Product.findByPk(productId, {
                lock: true,
                transaction
            });

            if (!product) {
                throw new Error('Product not found');
            }

            const oldStock = product.stock;
            const newStock = oldStock + quantity;

            if (newStock < 0) {
                throw new Error('Stock adjustment would result in negative stock');
            }

            // Update product stock
            await product.update({ stock: newStock }, { transaction });

            // Record stock adjustment
            await StockHistory.create({
                productId,
                oldQuantity: oldStock,
                newQuantity: newStock,
                adjustment: quantity,
                reason
            }, { transaction });

            await transaction.commit();
            return product;
        } catch (error) {
            await transaction.rollback();
            throw error;
        }
    }

    async getProductAvailability(productId) {
        const product = await Product.findByPk(productId);
        if (!product) {
            throw new Error('Product not found');
        }

        const reservations = await StockReservation.sum('quantity', {
            where: {
                productId,
                expiresAt: {
                    [Op.gt]: new Date()
                }
            }
        }) || 0;

        return {
            totalStock: product.stock,
            reservedStock: reservations,
            availableStock: product.stock - reservations,
            lowStock: product.stock <= this.LOW_STOCK_THRESHOLD,
            outOfStock: product.stock === 0
        };
    }
}

// Export a singleton instance
export const inventoryService = new InventoryService(); 