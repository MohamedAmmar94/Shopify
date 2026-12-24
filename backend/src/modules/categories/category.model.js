import { DataTypes, Model } from "sequelize";
import { sequelize } from "../../config/database.js";
import { newUuid } from "../../common/utils/uuid.js";

export class Category extends Model {}

Category.init(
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
    parentId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      defaultValue: null,
    },
    slug: { type: DataTypes.STRING(100), allowNull: true, unique: true },
    name: { type: DataTypes.STRING(100), allowNull: false },
    description: { type: DataTypes.TEXT, allowNull: true },
    // avatar: { type: DataTypes.STRING(255), allowNull: true },
    isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    deletedAt: "destroyTime",
  },
  {
    sequelize,
    tableName: "categories",
    defaultScope: { attributes: { exclude: [] } },
  },
);
