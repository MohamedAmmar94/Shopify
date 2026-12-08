import { RefreshToken } from "./refresh-token.model.js";

export const create = (data, options) => RefreshToken.create(data, options);

export const findByHash = (type, tokenHash) =>
  RefreshToken.findOne({ where: { subjectType: type, tokenHash } });

export const claim = async (id, options) => {
  const [affected] = await RefreshToken.update(
    { revokedAt: new Date() },
    { where: { id, revokedAt: null }, ...options },
  );
  return affected === 1;
};

export const revokeFamily = (familyId) =>
  RefreshToken.update(
    { revokedAt: new Date() },
    { where: { familyId, revokedAt: null } },
  );
