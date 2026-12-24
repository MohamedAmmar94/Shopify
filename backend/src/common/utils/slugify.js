import {
  ConflictError,
  NotFoundError,
  ValidationError,
} from "../../common/errors/app-error.js";
export const slugify = (text) =>
  text
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 100);

export async function uniqueSlug(base, slugExists) {
  //generate unique slug
  const root = slugify(base) || "category";
  let slug = root;
  for (let n = 2; await slugExists(slug); n++) slug = `${root}-${n}`;
  return slug;
}
export async function explicitSlug(slug, slugExists, excludeId) {
  //check slug exists
  if (await slugExists(slug, excludeId)) {
    // console.log({ field: "slug", in: "body", message: "slug already used" });
    throw new ConflictError("Slug already used", {
      code: "SLUG_TAKEN",
      errors: [{ field: "slug", in: "body", message: "slug already used" }],
    });
  }
  return slug;
}
