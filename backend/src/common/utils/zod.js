import { z } from "zod";

export const msg = (label) => ({
  error: (issue) =>
    issue.input === undefined
      ? `${label} is required`
      : `${label} must be a string`,
});

export const uuidParams = z.object({ uuid: z.uuidv7() });
export const slugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .max(100)
  .regex(
    /^[\p{L}\p{N}]+(?:-[\p{L}\p{N}]+)*$/u,
    "slug may contain letters, numbers and single dashes only",
  );

export const emptyToNull = (value) => (value === "" ? null : value);

export const paginationQuery = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  sort: z.string().optional(),
});
// export const slug = z
//   .string()
//   .trim()
//   .toLowerCase()
//   .max(100)
//   .regex(
//     /^[\p{L}\p{N}]+(?:-[\p{L}\p{N}]+)*$/u,
//     "slug may contain letters, numbers and single dashes only",
//   );
