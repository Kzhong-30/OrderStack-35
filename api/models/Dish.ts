import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database.js';

interface DishAttributes {
  id: number;
  name: string;
  price: number;
  image: string;
  description: string;
  monthlySales: number;
  stock: number;
  isActive: boolean;
  categoryId: number;
  createdAt: Date;
  updatedAt: Date;
}

interface DishCreationAttributes extends Optional<DishAttributes, 'id' | 'createdAt' | 'updatedAt' | 'monthlySales' | 'stock' | 'isActive' | 'description' | 'image'> {}

class Dish extends Model<DishAttributes, DishCreationAttributes> {}

Dish.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    price: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
    image: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    monthlySales: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    stock: {
      type: DataTypes.INTEGER,
      defaultValue: 100,
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
    categoryId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
  },
  {
    sequelize,
    modelName: 'Dish',
    tableName: 'dishes',
  }
);

export default Dish;
