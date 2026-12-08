// media controller
import { NotFoundError } from "../../common/errors/app-error.js";
import { success, created } from "../../common/utils/api-response.js";
import { MediaResource } from "./media.resource.js";
import * as mediaService from "./media.service.js";

export function createMediaController({ type, label, findOwnerId, maxImages }) {
  const ownerId = async (req) => {
    const id = await findOwnerId(req.params.uuid);
    if (!id) throw new NotFoundError(`${label} not found`);
    return id;
  };

  return {
    attach: async (req, res) =>
      created(
        res,
        MediaResource.collection(
          await mediaService.attach({
            type,
            ownerId: await ownerId(req),
            files: req.files,
            maxImages,
          }),
        ),
      ),

    detach: async (req, res) =>
      success(
        res,
        MediaResource.collection(
          await mediaService.detach({
            type,
            ownerId: await ownerId(req),
            mediaUuid: req.params.mediaUuid,
          }),
        ),
      ),

    updateAlt: async (req, res) =>
      success(
        res,
        MediaResource.collection(
          await mediaService.updateAlt({
            type,
            ownerId: await ownerId(req),
            mediaUuid: req.params.mediaUuid,
            alt: req.validated.body.alt,
          }),
        ),
      ),

    reorder: async (req, res) =>
      success(
        res,
        MediaResource.collection(
          await mediaService.reorder({
            type,
            ownerId: await ownerId(req),
            order: req.validated.body.order,
          }),
        ),
      ),
  };
}
