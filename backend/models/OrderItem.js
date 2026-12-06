//FILE: OrderItem.js from backend/models/OrderItem.js

import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';
import Order from './Order.js';
import Product from './Product.js';

const OrderItem = sequelize.define('OrderItem', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  quantity: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  orderId: {
    type: DataTypes.INTEGER,
    references: {
      model: Order,
      key: 'id'
    }
  },
  productId: {
    type: DataTypes.INTEGER.UNSIGNED,
    references: {
      model: Product,
      key: 'id'
    }
  }
});

export default OrderItem;
OrderItem.addHook('afterCreate', async (orderItem, options) => {
  const order = await Order.findByPk(orderItem.orderId);
  if (order) {
    order.total += orderItem.quantity * orderItem.price;
    await order.save();
  }
});