import { RefreshToken } from "./RefreshToken.model.js";

export async function createRefreshToken(data, options) {
  // console.log(data, options);
  return await RefreshToken.create(data, options);
}
export const findRefreshTokenByHash = (tokenHash) =>
  RefreshToken.findOne({ where: { tokenHash } });

export const claimRefreshToken = async (id, options) => {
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
