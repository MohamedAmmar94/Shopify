import { Client } from "./client.model.js";
// import { ClientRefreshToken } from "./client-refresh-token.model.js";
import { RefreshToken } from "../auth/RefreshToken.model.js";
export const findByUuid = (uuid) => Client.findOne({ where: { uuid } });
export const findById = (id) => Client.findByPk(id);
export const findByEmailWithPassword = (email) =>
  Client.unscoped().findOne({ where: { email } });
export const emailExists = async (email) =>
  (await Client.count({ where: { email } })) > 0;
export const create = (data, options) => Client.create(data, options);
export const findBy = (where) => {
  return Client.findOne({
    where,
  });
};
