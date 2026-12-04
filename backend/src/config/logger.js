import pino from "pino";
import { env } from "./env.js";
import { randomUUID } from "crypto";
pino.destination("./src/logs/app.log");
export const logger = pino(
  {
    level: env.isTest ? "silent" : env.isProd ? "info" : "debug",
    redact: [
      "req.headers.authorization",
      "req.headers.cookie",
      "req.body.password",
    ],
  },
  pino.destination({
    dest: "./src/logs/app.log",
    mkdir: true,
    sync: false,
  }),
);
export const genReqId = (req, res) => {
  return randomUUID();
};
//كلمة redact معناها إخفاء أو حجب بيانات حساسة قبل تسجيلها في الـ Logs.
