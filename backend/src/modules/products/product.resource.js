// product resource
// category resource
import { defineResource } from "../../common/utils/resource.js";
import { MediaResource } from "../media/media.resource.js";
import { CategoryResource } from "../categories/category.resource.js";
export const ProductResource = defineResource((product, ctx) => ({
  id: product.uuid,
  sku: product.sku,
  slug: product.slug,
  description: product.description,
  stock: product.stock,
  priceCents: product.priceCents,
  isActive: product.isActive,
  images: MediaResource.collection(product.images ?? []),
  category: CategoryResource(product.category),
  createdAt: product.createdAt,
}));
