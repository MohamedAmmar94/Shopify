// category resource
import { defineResource } from "../../common/utils/resource.js";
import { MediaResource } from "../media/media.resource.js";

export const CategoryResource = defineResource((category, ctx) => ({
  id: category.uuid,
  name: category.name,
  slug: category.slug,
  description: category.description,
  parentId: ctx?.parentUuid ?? category.parent?.uuid ?? null,
  isActive: category.isActive,
  images: MediaResource.collection(category.images ?? []),
  createdAt: category.createdAt,
}));

export const toTreeResource = (node) => ({
  ...CategoryResource(node.category, { parentUuid: node.parentUuid }),
  children: node.children.map(toTreeResource),
});
