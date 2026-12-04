import { DataTypes, Model } from "sequelize";
import { sequelize } from "../../config/database.js";

export class RefreshToken extends Model {}

RefreshToken.init(
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
    },
    authenticatableId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    authenticatableType: { type: DataTypes.CHAR(255), allowNull: false },
    tokenHash: { type: DataTypes.CHAR(64), allowNull: false, unique: true },
    familyId: { type: DataTypes.CHAR(36), allowNull: false },
    expiresAt: { type: DataTypes.DATE, allowNull: false },
    revokedAt: { type: DataTypes.DATE, allowNull: true },
    userAgent: { type: DataTypes.STRING(255), allowNull: true },
    ip: { type: DataTypes.STRING(45), allowNull: true },
  },
  { sequelize, tableName: "refresh_tokens", updatedAt: false },
);
