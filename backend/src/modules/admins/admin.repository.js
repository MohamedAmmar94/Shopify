import { Admin } from "./admin.model.js";

export const findByUuid = (uuid) => Admin.findOne({ where: { uuid } });
export const findById = (id) => Admin.findByPk(id);
export const findByEmailWithPassword = (email) =>
  Admin.unscoped().findOne({ where: { email } });
export const create = (data) => Admin.create(data);
