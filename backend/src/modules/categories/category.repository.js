// category repository
import { Op } from "sequelize";
import { Category } from "./category.model.js";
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
const parentInclude = { model: Category, as: "parent", attributes: ["uuid"] };

export const findByUuid = (uuid, { activeOnly = false } = {}) =>
  Category.findOne({
    where: { uuid, ...(activeOnly && { isActive: true }) },
    include: [parentInclude, imagesInclude],
  });

export const findPlainByUuid = (uuid) => Category.findOne({ where: { uuid } });
export const findById = (id) => Category.findByPk(id);
export const findIdByUuid = async (uuid) =>
  (await Category.findOne({ where: { uuid }, attributes: ["id"] }))?.id ?? null;
export const FindManyByIds = (ids, options = {}) =>
  Category.findAll({ ...options, where: { id: ids } });
export const FindManyByUuids = (ids, options = {}) =>
  Category.findAll({ ...options, where: { uuid: ids } });
export const slugExists = async (slug, excludeId) =>
  (await Category.count({
    where: { slug, ...(excludeId && { id: { [Op.ne]: excludeId } }) },
  })) > 0;

export const create = (data) => Category.create(data);
export const updateUsingUuid = (uuid, data, options = {}) =>
  Category.update(data, { where: { uuid } }, { ...options });

export function list({
  q,
  parentId,
  root,
  isActive,
  includeInactive = false,
  ...pageOptions
}) {
  const where = {};
  if (!includeInactive) where.isActive = true;
  else if (isActive !== undefined) where.isActive = isActive;
  if (q) where.name = { [Op.like]: `%${escapeLike(q)}%` };
  if (parentId) where.parentId = parentId;
  if (root) where.parentId = null;

  return paginate(Category, {
    where,
    include: [parentInclude, imagesInclude],
    allowedSort: ["name", "createdAt"],
    defaultOrder: [["name", "ASC"]],
    ...pageOptions,
  });
}

export const listActive = () =>
  Category.findAll({
    where: { isActive: true },
    include: [imagesInclude],
    order: [
      ["name", "ASC"],
      ["id", "ASC"],
    ],
  });
export const DeleteMany = (ids) =>
  Category.destroy({
    where: {
      id: ids,
    },
  });
//=============================

export const deleteManyByUidd = (uuids, options = {}) =>
  Category.destroy({
    ...options,
    where: {
      uuid: uuids,
    },
  });
