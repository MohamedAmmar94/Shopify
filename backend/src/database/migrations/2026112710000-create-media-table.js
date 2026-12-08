import { DataTypes, Sequelize } from "sequelize";

export async function up(queryInterface) {
  await queryInterface.createTable("media", {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
    },
    uuid: { type: DataTypes.CHAR(36), allowNull: false, unique: true },
    mediable_type: {
      type: DataTypes.STRING(255), //ENUM("category", "product"),
      allowNull: false,
    },
    mediable_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    path: { type: DataTypes.STRING(255), allowNull: false },
    mime_type: { type: DataTypes.STRING(50), allowNull: false },
    size: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    alt: { type: DataTypes.STRING(255), allowNull: true },
    position: {
      type: DataTypes.SMALLINT.UNSIGNED,
      allowNull: false,
      defaultValue: 0,
    },
    created_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
    },
    updated_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
    },
    deleted_at: { type: DataTypes.DATE, allowNull: true },
  });

  await queryInterface.addIndex(
    "media",
    ["mediable_type", "mediable_id", "position"],
    {
      name: "media_owner_position_idx",
    },
  );
}

export async function down(queryInterface) {
  await queryInterface.dropTable("media");
}
