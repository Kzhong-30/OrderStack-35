import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database.js';

interface CartAttributes {
  id: number;
  userId: number;
  dishId: number;
  quantity: number;
  createdAt: Date;
  updatedAt: Date;
}

interface CartCreationAttributes extends Optional<CartAttributes, 'id' | 'createdAt' | 'updatedAt' | 'quantity'> {}

class Cart extends Model<CartAttributes, CartCreationAttributes> {}

Cart.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    dishId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    quantity: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1,
    },
  },
  {
    sequelize,
    modelName: 'Cart',
    tableName: 'carts',
  }
);

export default Cart;
