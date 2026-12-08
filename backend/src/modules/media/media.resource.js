// media resource
import { defineResource } from "../../common/utils/resource.js";
import { urlFor } from "../../common/storage/storage.service.js";

export const MediaResource = defineResource((media) => ({
  id: media.uuid,
  url: urlFor(media.path),
  mimeType: media.mimeType,
  size: media.size,
  alt: media.alt,
  position: media.position,
}));
