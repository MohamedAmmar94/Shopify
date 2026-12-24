import { z } from "zod";
import { msg, uuidParams, slugSchema } from "../../common/utils/zod.js";
import { paginationQuery } from "../../common/utils/pagination.schema.js";
// const slug = z
//   .string()
//   .trim()
//   .toLowerCase()
//   .max(100)
//   .regex(
//     /^[\p{L}\p{N}]+(?:-[\p{L}\p{N}]+)*$/u,
//     "slug may contain letters, numbers and single dashes only",
//   );

const body = z.object({
  name: z
    .string(msg("name"))
    .trim()
    .min(1, "name is required")
    .max(100, "name is too long"),
  slug: slugSchema.optional(),
  description: z.string().trim().max(2000).nullable().optional(),
  parentId: z.uuidv7().nullable().optional(),
  // isActive: z.boolean().optional(),
  keepImages: z
    .string()
    .transform((v) => JSON.parse(v))
    .pipe(z.array(z.string()))
    .optional(),
  isActive: z.preprocess((value) => {
    if (value === "true") return true;
    if (value === "false") return false;
    return value;
  }, z.boolean().optional()),
});

export const createCategorySchema = { body };

export const updateCategorySchema = {
  params: uuidParams,
  body: body
    .partial()
    .refine(
      (value) => Object.keys(value).length > 0,
      "At least one field is required",
    ),
};

export const listCategoriesSchema = {
  query: paginationQuery
    .extend({
      q: z.string().trim().max(100).optional(),
      parentId: z.uuidv7().optional(),
      root: z.stringbool().optional(),
    })
    .refine(
      (query) => !(query.parentId && query.root),
      "Use either parentId or root, not both",
    ),
};
export const adminListCategoriesSchema = {
  query: paginationQuery
    .extend({
      q: z.string().trim().max(100).optional(),
      parentId: z.uuidv7().optional(),
      root: z.stringbool().optional(),
      isActive: z.stringbool().optional(),
    })
    .refine(
      (query) => !(query.parentId && query.root),
      "Use either parentId or root, not both",
    ),
};
export const uuidParamsSchema = { params: uuidParams };
export const bulkDeleteCategoriesSchema = {
  body: z.object({
    uuids: z.array(z.uuidv7()).min(1),
  }),
};
