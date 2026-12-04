import * as repo from "./client.repository.js";
import * as refreshTokenRepo from "../auth/RefreshToken.repository.js";
import { verifyPassword, hashPassword } from "../../common/auth/password.js";
import {
  generateRefreshToken,
  hashToken,
  refreshExpiryDate,
} from "../../common/auth/refresh-token.js";
import {
  UnauthorizedError,
  ConflictError,
} from "../../common/errors/app-error.js";
import { UniqueConstraintError } from "sequelize";
import { sequelize } from "../../config/database.js";
import { newUuid } from "../../common/utils/uuid.js";
import * as storage from "../../common/storage/storage.service.js";
// import { createRefreshToken } from "../auth/RefreshToken.repository.js";
import { signAccessToken } from "../../common/auth/access-token.js";
import { env } from "../../config/env.js";
async function generateJwtTokens(
  client,
  { familyId = newUuid(), ctx = {}, transaction } = {},
) {
  const { token, hash } = generateRefreshToken();
  await refreshTokenRepo.createRefreshToken(
    {
      authenticatableId: client.id,
      authenticatableType: "client",
      tokenHash: hash,
      familyId,
      expiresAt: refreshExpiryDate(),
      userAgent: ctx.userAgent?.slice(0, 255),
      ip: ctx.ip,
    },
    { transaction },
  );
  return {
    accessToken: signAccessToken({ uuid: client.uuid, type: "client" }),
    refreshToken: token,
    expiresIn: env.ACCESS_TOKEN_TTL_SECONDS,
  };
}
const emailTaken = () =>
  new ConflictError("Email already registered", {
    code: "EMAIL_TAKEN",
    errors: [
      { field: "email", in: "body", message: "email already registered" },
    ],
  });
export async function register(data, file, ctx) {
  // 1) فحص الصورة الأول (من غير أي كتابة)
  const image = file ? await storage.inspectImage(file) : null;
  // console.log(image);
  // 2) فحص الإيميل: رسالة واضحة للمستخدم (والـ UNIQUE في الـ DB هو الضمان الحقيقي ضد الـ race)
  // console.log(data.email);
  if (await repo.emailExists(data.email)) {
    // console.log("Email already registered:", data.email);
    throw emailTaken();
  }

  // 3) كل حاجة عدّت => دلوقتي بس نكتب الصورة على الدسك
  const avatar = image ? await storage.save(image, "clients") : null;
  try {
    return await sequelize.transaction(async (transaction) => {
      const client = await repo.create(
        { ...data, password: await hashPassword(data.password), avatar },
        { transaction },
      );
      // console.log(client);

      const session = await generateJwtTokens(client, { ctx, transaction });

      return { client, ...session };
    });
  } catch (err) {
    // console.log("Error occurred while registering client:", err);
    await storage.remove(avatar); // 4) لو الـ DB فشلت: نمسح الصورة
    // طلبين متزامنين عدّوا الفحص مع بعض، والـ UNIQUE في الـ DB وقّف التاني: نفس الرد بالظبط
    if (err instanceof UniqueConstraintError) throw emailTaken();
    throw err;
  }
}

export async function login({ email, password }, ctx) {
  const client = await repo.findByEmailWithPassword(email);
  const passwordOk = await verifyPassword(password, client?.password);
  if (!client || !passwordOk || !client.isActive) {
    throw new UnauthorizedError("Invalid email or password", {
      code: "INVALID_CREDENTIALS",
    });
  }
  const session = await generateJwtTokens(client, { ctx });
  return { client, ...session };
}
const invalidRefresh = () =>
  new UnauthorizedError("Invalid refresh token", {
    code: "INVALID_REFRESH_TOKEN",
  });

// Rotation: كل تجديد بيلغي التوكن القديم ويطلّع جديد. لو توكن قديم اتستخدم تاني => اتسرق => نلغي الجلسة كلها.
export async function refresh(rawToken, ctx) {
  console.log("refresh token:", rawToken);
  if (!rawToken) throw invalidRefresh();

  const stored = await refreshTokenRepo.findRefreshTokenByHash(
    hashToken(rawToken),
  );
  console.log("stored refresh token:", stored);
  if (!stored) throw invalidRefresh();

  if (stored.revokedAt) {
    await refreshTokenRepo.revokeFamily(stored.familyId);
    throw new UnauthorizedError("Refresh token reuse detected", {
      code: "REFRESH_TOKEN_REUSED",
    });
  }
  if (stored.expiresAt <= new Date()) throw invalidRefresh();
  console.log(
    "passed all checks, generating new tokens for clientId:",
    stored.clientId,
  );
  const result = await sequelize.transaction(async (transaction) => {
    if (!(await refreshTokenRepo.claimRefreshToken(stored.id, { transaction })))
      return null; // حد سبقنا (طلب متزامن)
    const client = await repo.findBy({ id: stored.authenticatableId });
    if (!client?.isActive) throw invalidRefresh();
    return {
      client,
      ...(await generateJwtTokens(client, {
        familyId: stored.familyId,
        ctx,
        transaction,
      })),
    };
  });

  if (!result) {
    await refreshTokenRepo.revokeFamily(stored.familyId); // برا الـ transaction عشان ما يتعملهاش rollback
    throw new UnauthorizedError("Refresh token reuse detected", {
      code: "REFRESH_TOKEN_REUSED",
    });
  }
  return result;
}

export async function logout(rawToken) {
  if (!rawToken) return;
  const stored = await refreshTokenRepo.findRefreshTokenByHash(
    hashToken(rawToken),
  );
  if (stored) await refreshTokenRepo.revokeFamily(stored.familyId); // بنلغي الجلسة كلها مش التوكن الحالي بس
}
