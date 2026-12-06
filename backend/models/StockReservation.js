import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';
import Product from './Product.js';

const StockReservation = sequelize.define('StockReservation', {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true
    },
    productId: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: false,
        references: {
            model: Product,
            key: 'id'
        }
    },
    quantity: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: {
            min: 1
        }
    },
    expiresAt: {
        type: DataTypes.DATE,
        allowNull: false
    },
    sessionId: {
        type: DataTypes.STRING,
        allowNull: true
    },
    userId: {
        type: DataTypes.INTEGER,
        allowNull: true
    },
    createdAt: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW
    }
}, {
    timestamps: true,
    updatedAt: false,
    indexes: [
        {
            name: 'idx_expiration',
            fields: ['expiresAt']
        },
        {
            name: 'idx_session',
            fields: ['sessionId']
        },
        {
            name: 'idx_user',
            fields: ['userId']
        }
    ]
});

// Add association
StockReservation.belongsTo(Product, { foreignKey: 'productId' });
Product.hasMany(StockReservation, { foreignKey: 'productId' });

// Add hooks for automatic cleanup of expired reservations
StockReservation.addHook('afterCreate', async (reservation) => {
    // Schedule cleanup of expired reservation
    const delay = reservation.expiresAt - new Date();
    if (delay > 0) {
        setTimeout(async () => {
            const expired = await StockReservation.findByPk(reservation.id);
            if (expired) {
                const transaction = await sequelize.transaction();
                try {
                    // Return stock to product
                    await Product.increment(
                        { stock: expired.quantity },
                        { 
                            where: { id: expired.productId },
                            transaction
                        }
                    );
                    // Delete reservation
                    await expired.destroy({ transaction });
                    await transaction.commit();
                } catch (error) {
                    await transaction.rollback();
                    console.error('Error cleaning up expired reservation:', error);
                }
            }
        }, delay);
    }
});

export default StockReservation; 