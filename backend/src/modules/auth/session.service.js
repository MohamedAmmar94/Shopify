import { env } from "../../config/env.js";
import { sequelize } from "../../config/database.js";
import { UnauthorizedError } from "../../common/errors/app-error.js";
import { signAccessToken } from "../../common/auth/access-token.js";
import {
  generateRefreshToken,
  hashToken,
  refreshExpiryDate,
} from "../../common/auth/refresh-token.js";
import { newUuid } from "../../common/utils/uuid.js";
import * as repo from "./refresh-token.repository.js";

const invalid = () =>
  new UnauthorizedError("Invalid refresh token", {
    code: "INVALID_REFRESH_TOKEN",
  });
const reused = () =>
  new UnauthorizedError("Refresh token reuse detected", {
    code: "REFRESH_TOKEN_REUSED",
  });

export function createSessionService({ type, findAccountById }) {
  // Issue a new session for the given account
  async function issue(
    account,
    { familyId = newUuid(), ctx = {}, transaction } = {},
  ) {
    const { token, hash } = generateRefreshToken();
    await repo.create(
      {
        subjectType: type,
        subjectId: account.id,
        tokenHash: hash,
        familyId,
        expiresAt: refreshExpiryDate(),
        userAgent: ctx.userAgent?.slice(0, 255),
        ip: ctx.ip,
      },
      { transaction },
    );
    return {
      accessToken: signAccessToken({ uuid: account.uuid, type }),
      refreshToken: token,
      expiresIn: env.ACCESS_TOKEN_TTL_SECONDS,
    };
  }

  async function refresh(rawToken, ctx) {
    if (!rawToken) throw invalid();

    const stored = await repo.findByHash(type, hashToken(rawToken));
    if (!stored) throw invalid();

    if (stored.revokedAt) {
      await repo.revokeFamily(stored.familyId);
      throw reused();
    }
    if (stored.expiresAt <= new Date()) throw invalid();

    const result = await sequelize.transaction(async (transaction) => {
      // Claim the token (mark it as revoked) to prevent reuse
      if (!(await repo.claim(stored.id, { transaction }))) return null;
      const account = await findAccountById(stored.subjectId);
      if (!account?.isActive) throw invalid();
      // Issue a new refresh token for the same family
      return {
        account,
        ...(await issue(account, {
          familyId: stored.familyId,
          ctx,
          transaction,
        })),
      };
    });

    if (!result) {
      // Token was already claimed by another request, revoke all family tokens to prevent further reuse
      await repo.revokeFamily(stored.familyId);
      throw reused();
    }
    return result;
  }

  async function logout(rawToken) {
    if (!rawToken) return;
    const stored = await repo.findByHash(type, hashToken(rawToken));
    if (stored) await repo.revokeFamily(stored.familyId);
  }

  return { issue, refresh, logout };
}
