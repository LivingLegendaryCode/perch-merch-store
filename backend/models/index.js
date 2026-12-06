import './StockHistory.js';
import './StockReservation.js';
//FILE: index.js from backend/models/index.js

import User from './User.js';
import Order from './Order.js';
import OrderItem from './OrderItem.js';
import Product from './Product.js';
import Category from './Category.js';
import Customer from './Customers.js';

// Define associations
User.hasMany(Order, { foreignKey: 'userId', onDelete: 'CASCADE' });
Order.belongsTo(User, { foreignKey: 'userId' });

Order.hasMany(OrderItem, { foreignKey: 'orderId', onDelete: 'CASCADE' });
OrderItem.belongsTo(Order, { foreignKey: 'orderId' });

Product.hasMany(OrderItem, { foreignKey: 'productId', onDelete: 'CASCADE' });
OrderItem.belongsTo(Product, { foreignKey: 'productId' });

Category.hasMany(Product, { foreignKey: 'categoryId', onDelete: 'CASCADE' });
Product.belongsTo(Category, { foreignKey: 'categoryId' });

// Function to sync database in correct order
export async function syncDatabase(sequelize) {
  await sequelize.sync(); // Create missing tables; never drop or alter existing tables.
}

export { User, Order, OrderItem, Product, Category, Customer };