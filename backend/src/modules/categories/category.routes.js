import { Router } from "express";
import { validate } from "../../common/middlewares/validate.js";
import { authenticateAdmin } from "../admins/auth/admin.guard.js";
import { createMediaRouter } from "../media/media.routes.js";
import {
  createCategorySchema,
  updateCategorySchema,
  listCategoriesSchema,
  uuidParamsSchema,
} from "./category.schemas.js";
import * as repo from "./category.repository.js";
import * as controller from "./category.controller.js";
const router = Router();
router.use(authenticateAdmin);

router.get("/", validate(listCategoriesSchema), controller.list);
router.get("/:uuid", validate(uuidParamsSchema), controller.show);
router.post(
  "/",

  validate(createCategorySchema),
  controller.create,
);
router.patch("/:uuid", validate(updateCategorySchema), controller.update);
router.delete("/:uuid", validate(uuidParamsSchema), controller.remove);
router.delete("/bulk", validate(uuidParamsSchema), controller.remove);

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
