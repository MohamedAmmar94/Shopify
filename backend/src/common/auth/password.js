import bcrypt from "bcrypt";
import { env } from "../../config/env.js";

// hash وهمي: لو الإيميل مش موجود بنقارن بيه برضه، فوقت الرد واحد ومحدش يعرف الإيميل مسجّل ولا لأ
const DUMMY_HASH = bcrypt.hashSync(
  "dummy-password-for-timing",
  env.BCRYPT_ROUNDS,
);

export const hashPassword = (plain) => bcrypt.hash(plain, env.BCRYPT_ROUNDS);
export const verifyPassword = (plain, hash) =>
  bcrypt.compare(plain, hash ?? DUMMY_HASH);
