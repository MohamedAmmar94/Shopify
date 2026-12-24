import { z } from "zod";
import { msg, uuidParams, slugSchema } from "../../common/utils/zod.js";
import { paginationQuery } from "../../common/utils/pagination.schema.js";
const body = z.object({
  sku: z
    .string(msg("sku"))
    .trim()
    .min(1, "sku is required")
    .max(100, "sku is too long"),
  slug: slugSchema.optional(),
  description: z.string().trim().max(2000).nullable().optional(),
  category_id: z.uuidv7(),
  //   seller_id: z.uuidv7().nullable().optional(),
  isActive: z.preprocess((value) => {
    switch (value) {
      case "true":
        return true;
      case "false":
        return false;
      default:
        return false;
    }
  }, z.boolean().optional()),
  stock: z.coerce.number(),
  priceCents: z.coerce.number(),
  keepImages: z
    .string()
    .transform((v) => JSON.parse(v))
    .pipe(z.array(z.string()))
    .optional(),
});
export const adminListProductsSchema = {
  query: paginationQuery.extend({
    q: z.string().trim().max(100).optional(),
    isActive: z.stringbool().optional(),
  }),
};

export const uuidParamsSchema = { params: uuidParams };
export const adminDeleteBulkProductSchema = { params: uuidParams };
export const adminStoreProductSchema = { body };
export const adminUpdateSchema = {
  params: uuidParams,
  body: body
    .partial()
    .refine(
      (value) => Object.keys(value).length > 0,
      "At least one field is required",
    ),
};
export const bulkDeleteProductsSchema = {
  body: z.object({
    uuids: z.array(z.uuidv7()).min(1),
  }),
};
