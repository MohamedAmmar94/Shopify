import { Router } from "express";
import { validate } from "../../../common/middlewares/validate.js";
import { authLimiter } from "../../../common/middlewares/rate-limit.js";
import { authenticateAdmin } from "../auth/admin.guard.js";
import { adminLoginSchema } from "./admin-auth.schemas.js";
import * as controller from "./admin-auth.controller.js";
import { uploadImage } from "../../../common/middlewares/upload.js";
const router = Router();

router.post(
  "/login",
  authLimiter,
  uploadImage("avatar"),
  validate(adminLoginSchema),
  controller.login,
);

router.post("/refresh", authLimiter, uploadImage("avatar"), controller.refresh);
router.post("/logout", uploadImage("avatar"), controller.logout);
router.get("/me", authenticateAdmin, controller.me);

export default router;
