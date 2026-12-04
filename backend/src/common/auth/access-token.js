import jwt from "jsonwebtoken";
import { env } from "../../config/env.js";

const ISSUER = "shopify-api";

// sub = الـ uuid (مش الـ id الرقمي)، و type = نوع الحساب (client | seller | admin)
export const signAccessToken = ({ uuid, type }) =>
  jwt.sign({ type }, env.JWT_ACCESS_SECRET, {
    subject: uuid,
    issuer: ISSUER,
    algorithm: "HS256",
    expiresIn: env.ACCESS_TOKEN_TTL_SECONDS,
  });

// بنحدد الخوارزمية صراحةً: ده بيمنع هجوم alg confusion
export const verifyAccessToken = (token) =>
  jwt.verify(token, env.JWT_ACCESS_SECRET, {
    algorithms: ["HS256"],
    issuer: ISSUER,
  });
