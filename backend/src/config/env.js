import "dotenv/config";
import { z } from "zod";
//coerce بيحول القيمه قبل التحقق
//transform بيحول بعد التحقق
const schema = z.object({
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
  //TRUST_PROXY علشان اخليه يثق فى ال ip اللى جاى فى الهيدر علشان يوصل لip العميل مش nginx مثلا
  TRUST_PROXY: z.coerce.number().int().min(0).default(1),
  PORT: z.coerce.number().int().positive().default(5000),
  DATABASE_URL: z.string().min(1),
  DB_HOST: z.string().default("localhost"),
  DB_PORT: z.coerce.number().int().default(3306),
  DB_NAME: z.string().min(1),
  DB_USER: z.string().min(1),
  DB_PASSWORD: z.string().min(1),
  //للسماح للفرونت الوصول للapi
  CORS_ORIGINS: z
    .string()
    .default("http://localhost:5174")
    .transform((value) => value.split(",").map((origin) => origin.trim())),
  BCRYPT_ROUNDS: z.coerce.number().int().min(4).max(15).default(12),
  UPLOAD_DIR: z.string().default("src/storage/uploads"),
  PUBLIC_URL: z.url().default("http://localhost:5000"),
  JWT_ACCESS_SECRET: z
    .string()
    .min(32, "JWT_ACCESS_SECRET must be at least 32 characters"),
  ADMIN_COOKIE_SECRET: z
    .string()
    .min(32, "ADMIN_COOKIE_SECRET must be at least 32 characters"),
  ADMIN_SESSION_SECRET: z
    .string()
    .min(32, "ADMIN_SESSION_SECRET must be at least 32 characters"),
  ACCESS_TOKEN_TTL_SECONDS: z.coerce.number().int().positive().default(900),
  REFRESH_TOKEN_TTL_DAYS: z.coerce.number().int().positive().default(30),
  COOKIE_SAME_SITE: z.enum(["lax", "strict", "none"]).default("lax"), //same site attribute for cookies, can be "lax", "strict", or "none"
  ADMIN_SEED_EMAIL: z.string().email().optional(),
  ADMIN_SEED_PASSWORD: z.string().min(8).optional(),
});
//parse بيرمي exception لو فشل. safeParse بيرجع { success, data | error } ومبيرميش حاجة
const result = schema.safeParse(process.env);

if (!result.success) {
  //prettifyError بيطبع الأخطاء بشكل مقروء (شوف الـ output في التجربة: كل خطأ ومكانه).
  console.error(
    "Invalid environment variables:\n" + z.prettifyError(result.error),
  );
  process.exit(1);
}
//بيمنع أي ملف من تعديل الـ config بالغلط وقت التشغيل .الـ config بتتقرا بس.
export const env = Object.freeze({
  ...result.data,
  isProd: result.data.NODE_ENV === "production",
  isTest: result.data.NODE_ENV === "test",
});
