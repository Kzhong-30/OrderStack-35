import sequelize from '../config/database.js';
import Category from './Category.js';
import Dish from './Dish.js';
import Order from './Order.js';
import OrderItem from './OrderItem.js';

Category.hasMany(Dish, { foreignKey: 'categoryId', as: 'dishes' });
Dish.belongsTo(Category, { foreignKey: 'categoryId', as: 'category' });

Order.hasMany(OrderItem, { foreignKey: 'orderId', as: 'items' });
OrderItem.belongsTo(Order, { foreignKey: 'orderId', as: 'order' });

export { sequelize, Category, Dish, Order, OrderItem };
