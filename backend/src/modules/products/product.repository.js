// product repository
import { Op } from "sequelize";
import { Product } from "./product.model.js";
import { Category } from "../categories/category.model.js";
import { Media } from "../media/media.model.js";
import { paginate, escapeLike } from "../../common/utils/paginate.js";
const imagesInclude = {
  model: Media,
  as: "images",
  separate: true,
  order: [
    ["position", "ASC"],
    ["id", "ASC"],
  ],
};
const included = {
  model: Category,
  as: "category",
  attributes: ["uuid", "name", "slug"],
  include: [
    {
      model: Media,
      as: "images",
      //   attributes: ["id", "url"],
    },
  ],
};
export const List = ({ q, ...pageOptions }) => {
  const where = {};
  //   if (q) where.sku = { [Op.like]: `%${escapeLike(q)}%` };
  if (q) {
    where[Op.or] = [
      { sku: { [Op.like]: `%${escapeLike(q)}%` } },
      { description: { [Op.like]: `%${escapeLike(q)}%` } },
      { slug: { [Op.like]: `%${escapeLike(q)}%` } },
    ];
  }
  return paginate(Product, {
    ...pageOptions,
    where: {
      ...pageOptions.where,
      ...where,
    },
    include: [imagesInclude, included],
    allowedSort: ["sku", "createdAt", "stock"],
    defaultOrder: [["sku", "ASC"]],

    // logging: console.log,
  });
};
export const slugExists = async (slug, excludeId) =>
  (await Product.count({
    where: { slug, ...(excludeId && { id: { [Op.ne]: excludeId } }) },
  })) > 0;
export const findByUuid = (uuid, options = {}) => {
  return Product.findOne({
    ...options,
    where: { ...options.where, uuid: uuid },
    include: [imagesInclude, included],
  });
};
export const findManyByUuid = (uuids, options = {}) => {
  return Product.findAll({
    ...options,
    where: { ...options.where, uuid: uuids },
    include: [imagesInclude, included],
  });
};

export const ListTrashed = (options = {}) => {
  return paginate(Product.findAll({ paranoid: false, ...options }));
};
export const restorTrashed = (uuid) => {
  return Product.restore({
    where: { uuid: uuid },
  });
};
export const store = async (data, options = {}) =>
  Product.create(data, options);
export const update = async (data, options = {}) =>
  Product.create(data, options);
export const updateUsingUuid = async (uuid, data, options = {}) =>
  Product.update(data, { where: { uuid: uuid } }, { ...options });
export const deleteManyByUidd = async (uuids, options = {}) => {
  return Product.destroy({ ...options, where: { uuid: { [Op.in]: uuids } } });
};
export const deleteByUidd = async (uuid, options = {}) => {
  return Product.destroy({ ...options, where: { uuid: uuid } });
};
