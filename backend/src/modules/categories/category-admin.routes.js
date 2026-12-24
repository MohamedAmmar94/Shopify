import { Router } from "express";
import { validate } from "../../common/middlewares/validate.js";
import { authenticateAdmin } from "../admins/auth/admin.guard.js";
import { createMediaRouter } from "../media/media.routes.js";
import {
  createCategorySchema,
  updateCategorySchema,
  adminListCategoriesSchema,
  uuidParamsSchema,
  bulkDeleteCategoriesSchema,
} from "./category.schemas.js";
import * as repo from "./category.repository.js";
import * as controller from "./category-admin.controller.js";
import { uploadImages } from "../../common/middlewares/upload.js";

const router = Router();

router.use(authenticateAdmin);
router.get("/", validate(adminListCategoriesSchema), controller.list);
router.get("/:uuid", validate(uuidParamsSchema), controller.show);
router.post(
  "/",
  uploadImages("images"),
  validate(createCategorySchema),
  controller.create,
);
router.patch(
  "/:uuid",
  uploadImages("images"),
  validate(updateCategorySchema),
  controller.update,
);
router.delete(
  "/delete/bulk",
  uploadImages("images"),
  validate(bulkDeleteCategoriesSchema),
  controller.removeMany,
);
router.delete("/:uuid", validate(uuidParamsSchema), controller.remove);

// router.use(
//   "/:uuid/images",
//   createMediaRouter({
//     type: "category",
//     label: "Category",
//     findOwnerId: repo.findIdByUuid,
//     maxImages: 5,
//   }),
// );

export default router;
