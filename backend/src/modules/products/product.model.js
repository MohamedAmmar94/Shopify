// product model
import { DataTypes, Model } from "sequelize";
import { sequelize } from "../../config/database.js";
import { newUuid } from "../../common/utils/uuid.js";

export class Product extends Model {}

Product.init(
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
    },
    uuid: {
      type: DataTypes.CHAR(36),
      allowNull: false,
      unique: true,
      defaultValue: newUuid,
    },
    category_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      defaultValue: null,
    },
    slug: { type: DataTypes.STRING(100), allowNull: true, unique: true },
    sku: { type: DataTypes.STRING(100), allowNull: false },
    description: { type: DataTypes.TEXT, allowNull: true },
    priceCents: { type: DataTypes.INTEGER, allowNull: false },
    stock: { type: DataTypes.INTEGER, allowNull: false },
    isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    seller_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      defaultValue: null,
    },
  },
  {
    sequelize,
    tableName: "products",
    defaultScope: { attributes: { exclude: [] } },
    timestamps: true,
    paranoid: true, //softdelete
    underscored: true,
  },
);
