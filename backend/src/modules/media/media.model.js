// media model
import { DataTypes, Model } from "sequelize";
import { sequelize } from "../../config/database.js";
import { newUuid } from "../../common/utils/uuid.js";

export class Media extends Model {}

Media.init(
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
    mediableType: { type: DataTypes.STRING(255), allowNull: false },
    mediableId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    path: { type: DataTypes.STRING(255), allowNull: false },
    mimeType: { type: DataTypes.STRING(50), allowNull: false },
    size: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    alt: { type: DataTypes.STRING(255), allowNull: true },
    position: {
      type: DataTypes.SMALLINT.UNSIGNED,
      allowNull: false,
      defaultValue: 0,
    },
  },
  { sequelize, tableName: "media" },
);
