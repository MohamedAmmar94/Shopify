// media repository
import { Media } from "./media.model.js";

const owner = (type, ownerId) => ({ mediableType: type, mediableId: ownerId });
const inOrder = [
  ["position", "ASC"],
  ["id", "ASC"],
];

export const findByOwner = (type, ownerId, options) =>
  Media.findAll({ where: owner(type, ownerId), order: inOrder, ...options });

export const findByOwners = (type, ownerIds, options = {}) =>
  Media.findAll({
    where: {
      mediableType: type,
      mediableId: ownerIds,
    },
    order: inOrder,
    ...options,
  });
export const countByOwner = (type, ownerId) =>
  Media.count({ where: owner(type, ownerId) });
//max بتجيب اكبر قيمه فى ال position عشان لو عايز اضيف حاجه جديده اعرف احطها فى اى مكان
// ولو مفيش بدل مانرجع Null بنرجع -1 علشان يبقى ال position الجديد هيبقى 0
export const maxPosition = async (type, ownerId, options) =>
  (await Media.max("position", { where: owner(type, ownerId), ...options })) ??
  -1;

export const findOne = (type, ownerId, uuid) =>
  Media.findOne({ where: { uuid, ...owner(type, ownerId) } });

export const createMany = (rows, options) => Media.bulkCreate(rows, options);
export const updatePosition = (id, position, options) =>
  Media.update({ position }, { where: { id }, ...options });
export const destroyAllByOwner = (type, ownerId, options) =>
  Media.destroy({ where: owner(type, ownerId), ...options });

export const deleteMany = (ids, options) =>
  Media.destroy({ where: { id: ids }, ...options });
