import { Router } from "express";
import { validate } from "../../common/middlewares/validate.js";
import { listCategoriesSchema, uuidParamsSchema } from "./category.schemas.js";
import * as controller from "./category.controller.js";

const router = Router();

router.get("/", validate(listCategoriesSchema), controller.list);
router.get("/tree", controller.tree);
router.get("/:uuid", validate(uuidParamsSchema), controller.show);

export default router;
