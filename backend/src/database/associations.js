import { Category } from "../modules/categories/category.model.js";
import { Media } from "../modules/media/media.model.js";

Category.belongsTo(Category, { as: "parent", foreignKey: "parentId" });
Category.hasMany(Category, { as: "children", foreignKey: "parentId" });

Category.hasMany(Media, {
  as: "images",
  foreignKey: "mediableId",
  constraints: false,
  scope: { mediableType: "category" },
});
