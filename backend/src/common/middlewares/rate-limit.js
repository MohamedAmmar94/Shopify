import rateLimit from "express-rate-limit";
import { env } from "../../config/env.js";

export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => env.isTest,
  message: {
    error: true,
    message: "Too many attempts, try again later",
    code: "RATE_LIMITED",
    data: null,
  },
});
