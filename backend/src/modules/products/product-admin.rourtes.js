import { Router } from "express";
import { validate } from "../../common/middlewares/validate.js";
import { authenticateAdmin } from "../admins/auth/admin.guard.js";

import { uploadImages } from "../../common/middlewares/upload.js";
import {
  adminListProductsSchema,
  uuidParamsSchema,
  adminStoreProductSchema,
  adminUpdateSchema,
  bulkDeleteProductsSchema,
} from "./product.schemas.js";
import * as controller from "./product-admin.controller.js";
const router = Router();
// router.use(authenticateAdmin); //middleware
router.get("/", validate(adminListProductsSchema), controller.list);
router.get("/:uuid", validate(uuidParamsSchema), controller.show);
router.post(
  "/",
  uploadImages("images"),
  validate(adminStoreProductSchema),
  controller.store,
);
router.patch(
  "/:uuid",
  uploadImages("images"),
  validate(adminUpdateSchema),
  controller.update,
);
router.delete(
  "/delete/bulk",
  uploadImages("images"),
  validate(bulkDeleteProductsSchema),
  controller.removeBulk,
);
router.delete("/:uuid", controller.remove);
export default router;
