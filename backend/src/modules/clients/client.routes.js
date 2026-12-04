import { Router } from "express";
import { uploadImage } from "../../common/middlewares/upload.js";
import { authLimiter } from "../../common/middlewares/rate-limit.js";
import { loginSchema, registerSchema } from "./client-auth.schemas.js";
import * as controller from "./client-auth.controller.js";
import { validate } from "../../common/middlewares/validate.js";
import { createAuthenticate } from "../../common/middlewares/authenticate.js";
import { findByUuid } from "./client.repository.js";
const router = Router();

router.post(
  "/register",
  authLimiter,
  uploadImage("avatar"),
  validate(registerSchema),
  controller.register,
);
router.post(
  "/login",
  authLimiter,
  uploadImage("avatar"),
  validate(loginSchema),
  controller.login,
);
router.post("/refresh", authLimiter, controller.refresh);
router.post("/logout", controller.logout);
router.get(
  "/me",
  createAuthenticate({ type: "client", loadAccount: findByUuid }),
  controller.me,
);
export default router;
