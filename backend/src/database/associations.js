import { Category } from "../modules/categories/category.model.js";
import { Product } from "../modules/products/product.model.js";
import { Seller } from "../modules/sellers/seller.model.js";
import { Media } from "../modules/media/media.model.js";

Category.belongsTo(Category, { as: "parent", foreignKey: "parentId" });
Category.hasMany(Category, { as: "children", foreignKey: "parentId" });

Category.hasMany(Media, {
  as: "images",
  foreignKey: "mediableId",
  constraints: false,
  scope: { mediableType: "category" },
});
Product.hasMany(Media, {
  as: "images",
  foreignKey: "mediableId",
  constraints: false,
  scope: { mediableType: "product" },
});
// Category -> Products
Category.hasMany(Product, {
  foreignKey: "category_id",
  as: "products",
});

// Product -> Category
Product.belongsTo(Category, {
  foreignKey: "category_id",
  as: "category",
});

// Seller -> Products
Seller.hasMany(Product, {
  foreignKey: "seller_id",
  as: "products",
});

// Product -> Seller
Product.belongsTo(Seller, {
  foreignKey: "seller_id",
  as: "seller",
});
