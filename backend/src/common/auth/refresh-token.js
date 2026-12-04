import { createHash, randomBytes } from "node:crypto";
import { env } from "../../config/env.js";

// الـ refresh token نص عشوائي (مش JWT): 32 byte = 256 bit، مستحيل يتخمّن.
// بنخزّن الـ hash بتاعه بس، فلو الـ DB اتسرّبت التوكنز نفسها مش هتتسرّب.
// SHA-256 كفاية هنا (مفيش داعي لـ bcrypt) لأن الإدخال عشوائي بالكامل مش باسورد بشري.
export const hashToken = (token) =>
  createHash("sha256").update(token).digest("hex");

export function generateRefreshToken() {
  const token = randomBytes(32).toString("base64url");
  return { token, hash: hashToken(token) };
}

export const refreshExpiryDate = () =>
  new Date(Date.now() + env.REFRESH_TOKEN_TTL_DAYS * 24 * 60 * 60 * 1000);

// الكوكي: httpOnly (الـ JS مبيقراهاش => XSS مبيسرقهاش) + path ضيق (بتتبعت لـ endpoints الـ auth بس)
export const refreshCookie = (name, path) => ({
  set(res, token) {
    res.cookie(name, token, {
      httpOnly: true,
      secure: env.isProd,
      sameSite: env.COOKIE_SAME_SITE,
      path,
      maxAge: env.REFRESH_TOKEN_TTL_DAYS * 24 * 60 * 60 * 1000,
    });
  },
  clear(res) {
    res.clearCookie(name, {
      httpOnly: true,
      secure: env.isProd,
      sameSite: env.COOKIE_SAME_SITE,
      path,
    });
  },
  read: (req) => req.cookies?.[name],
});
