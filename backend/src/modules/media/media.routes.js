import { Router } from "express";
import { validate } from "../../common/middlewares/validate.js";
import { uploadImages } from "../../common/middlewares/upload.js";
import { createMediaController } from "./media.controller.js";
import {
  ownerParamsSchema,
  mediaParamsSchema,
  reorderSchema,
  updateAltSchema,
} from "./media.schemas.js";
import { ComponentLoader } from "adminjs";

const componentLoader = new ComponentLoader();

const admin = new AdminJS({
  rootPath: "/admin",
  resources: adminResources,
  componentLoader,
  branding: {
    companyName: "Shopify Admin",
    withMadeWithLove: false,
  },
});
export function createMediaRouter({
  type,
  label,
  findOwnerId,
  guards = [],
  maxImages = 10,
}) {
  const controller = createMediaController({
    type,
    label,
    findOwnerId,
    maxImages,
  });
  const router = Router({ mergeParams: true });

  router.use(...guards);

  router.post(
    "/",
    validate(ownerParamsSchema),
    uploadImages("images", { maxCount: 8 }),
    controller.attach,
  );
  router.put("/order", validate(reorderSchema), controller.reorder);
  router.patch("/:mediaUuid", validate(updateAltSchema), controller.updateAlt);
  router.delete("/:mediaUuid", validate(mediaParamsSchema), controller.detach);

  return router;
}
