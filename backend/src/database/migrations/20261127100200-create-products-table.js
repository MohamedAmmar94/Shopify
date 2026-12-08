import { DataTypes, Sequelize } from "sequelize";

export async function up(queryInterface) {
  await queryInterface.createTable("products", {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
    },
    category_id: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false, // المنتج لازم يبقى في تصنيف
      references: { model: "categories", key: "id" },
      onDelete: "RESTRICT",
      onUpdate: "CASCADE",
    },
    // name: { type: DataTypes.STRING(200), allowNull: false },
    slug: { type: DataTypes.STRING(220), allowNull: false, unique: true },
    sku: { type: DataTypes.STRING(64), allowNull: true, unique: true },
    description: { type: DataTypes.TEXT, allowNull: true },
    price_cents: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    uuid: { type: DataTypes.CHAR(36), allowNull: false, unique: true },
    is_active: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },
    stock: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      defaultValue: 0,
    },
    seller_id: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: true,
      references: { model: "sellers", key: "id" },
      onDelete: "RESTRICT",
      onUpdate: "CASCADE",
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
    "products",
    ["category_id", "is_active", "created_at"],
    { name: "products_listing_idx" },
  );
  await queryInterface.addIndex("products", ["seller_id", "created_at"], {
    name: "products_seller_idx",
  });
}

export async function down(queryInterface) {
  await queryInterface.dropTable("products");
}
