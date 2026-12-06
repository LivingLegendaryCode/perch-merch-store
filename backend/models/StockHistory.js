import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';
import Product from './Product.js';

const StockHistory = sequelize.define('StockHistory', {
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
    oldQuantity: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    newQuantity: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    adjustment: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    reason: {
        type: DataTypes.STRING,
        allowNull: false
    },
    createdAt: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW
    }
}, {
    timestamps: true,
    updatedAt: false
});

// Add association
StockHistory.belongsTo(Product, { foreignKey: 'productId' });
Product.hasMany(StockHistory, { foreignKey: 'productId' });

export default StockHistory; 