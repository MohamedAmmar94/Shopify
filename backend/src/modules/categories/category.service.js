import { sequelize } from "../../config/database.js";
import {
  ConflictError,
  NotFoundError,
  ValidationError,
} from "../../common/errors/app-error.js";
import {
  slugify,
  explicitSlug,
  uniqueSlug,
} from "../../common/utils/slugify.js";
import { buildMeta } from "../../common/utils/paginate.js";
import * as mediaService from "../media/media.service.js";
import * as mediaRepo from "../media/media.repository.js";
import * as repo from "./category.repository.js";

const notFound = () => new NotFoundError("Category not found");
const parentError = (message) =>
  new ValidationError([{ field: "parentId", in: "body", message }]);

async function resolveParent(parentUuid) {
  if (!parentUuid) return null;
  const parent = await repo.findPlainByUuid(parentUuid);
  if (!parent) throw parentError("Parent category does not exist");
  return parent;
}

async function assertNoCycle(category, newParent) {
  let node = newParent;
  for (let depth = 0; node && depth < 50; depth++) {
    if (node.id === category.id)
      throw parentError(
        "A category cannot be moved under itself or its descendants",
      );
    node = node.parentId ? await repo.findById(node.parentId) : null;
  }
}

// async function uniqueSlug(base) {
//   const root = slugify(base) || "category";
//   let slug = root;
//   for (let n = 2; await repo.slugExists(slug); n++) slug = `${root}-${n}`;
//   return slug;
// }

// async function explicitSlug(slug, excludeId) {
//   if (await repo.slugExists(slug, excludeId)) {
//     throw new ConflictError("Slug already used", {
//       code: "SLUG_TAKEN",
//       errors: [{ field: "slug", in: "body", message: "slug already used" }],
//     });
//   }
//   return slug;
// }
const slugExists = (slug, excludeId) => repo.slugExists(slug, excludeId);
export async function create({ parentId, slug, files = [], ...data }) {
  const parent = await resolveParent(parentId);
  const finalSlug = slug
    ? await explicitSlug(slug, slugExists)
    : await uniqueSlug(data.name, slugExists);

  const savedMedia = await mediaService.saveImagesOnDisk("category", files);
  let category;
  try {
    // افتح transaction: التصنيف + الصور
    category = await sequelize.transaction(async (transaction) => {
      const created = await repo.create(
        { ...data, slug: finalSlug, parentId: parent?.id ?? null },
        { transaction },
      );

      if (savedMedia.length) {
        await mediaService.createRecords({
          type: "category",
          ownerId: created.id,
          saved: savedMedia,
          transaction,
        });
      }
      return created;
    });
  } catch (error) {
    await mediaService.removeFilesFromDisk(savedMedia.map(({ path }) => path)); // الـ rollback بيحصل لوحده، إحنا بنمسح الملفات بس
    throw error;
  }

  return repo.findByUuid(category.uuid);
}

export async function update(
  uuid,
  files = [],
  { parentId, slug, keepImages, ...changes },
) {
  // console.log("keeeeep : ", keepImages, "Files : ", files, changes);
  const category = await repo.findPlainByUuid(uuid);
  if (!category) throw notFound();
  const existing = await mediaService.findByOwner("category", category.id);
  const removed = keepImages
    ? existing.filter((m) => !keepImages.includes(m.uuid))
    : [];
  if (existing.length - removed.length + files.length > 8)
    throw new ValidationError([
      { field: "images", in: "body", message: "Maximum 8 images allowed" },
    ]);

  if (parentId !== undefined) {
    const parent = await resolveParent(parentId);
    if (parent) await assertNoCycle(category, parent);
    changes.parentId = parent?.id ?? null;
  }
  if (slug !== undefined)
    changes.slug = await explicitSlug(slug, slugExists, category.id);
  // console.log("save media on disk ");
  const savedMedia = await mediaService.saveImagesOnDisk("category", files);

  // console.log(removed);

  try {
    await sequelize.transaction(async (transaction) => {
      await repo.updateUsingUuid(uuid, changes, transaction);

      if (removed.length) {
        await mediaService.removeRecords(
          removed.map((m) => m.id),
          { transaction },
        );
        // console.log("remove media row success ");
      }

      if (savedMedia.length) {
        await mediaService.createRecords({
          type: "category",
          ownerId: category.id,
          saved: savedMedia,
          transaction,
        });
      }
    });
  } catch (error) {
    // console.log(error, savedMedia);
    await mediaService.removeFilesFromDisk(savedMedia.map(({ path }) => path)); // امسح الجديد بس
    throw error;
  }
  await mediaService.removeFilesFromDisk(removed.map((m) => m.path)); // امسح القديم
  // await category.update(changes);
  return repo.findByUuid(uuid);
}

export async function remove(uuid) {
  const category = await repo.findPlainByUuid(uuid);
  if (!category) throw notFound();

  const paths = await sequelize.transaction(async (transaction) => {
    const paths = await mediaService.removeAllFor("category", category.id, {
      transaction,
    });
    await category.destroy({ transaction });
    return paths;
  });
  await mediaService.removeFilesFromDisk(paths);
}

export async function getPublic(uuid) {
  const category = await repo.findByUuid(uuid, { activeOnly: true });
  if (!category) throw notFound();
  return category;
}

export async function getAny(uuid) {
  const category = await repo.findByUuid(uuid);
  if (!category) throw notFound();
  return category;
}

export async function list({ parentId, ...query }, { admin = false } = {}) {
  const options = { ...query, includeInactive: admin };
  if (!parentId) return repo.list(options);

  const parentInternalId = await repo.findIdByUuid(parentId);
  if (!parentInternalId)
    return {
      items: [],
      meta: buildMeta({ total: 0, page: query.page, limit: query.limit }),
    };
  return repo.list({ ...options, parentId: parentInternalId });
}

export async function tree() {
  const rows = await repo.listActive();
  const byId = new Map(rows.map((category) => [category.id, category]));
  const nodes = new Map(
    rows.map((category) => [
      category.id,
      {
        category,
        parentUuid: byId.get(category.parentId)?.uuid ?? null,
        children: [],
      },
    ]),
  );

  const roots = [];
  for (const category of rows) {
    const node = nodes.get(category.id);
    if (category.parentId === null) roots.push(node);
    else nodes.get(category.parentId)?.children.push(node);
  }
  return roots;
}
export async function removeMany(ids) {
  try {
    await sequelize.transaction(async (transaction) => {
      const categories = await repo.FindManyByUuids(ids);
      // console.log(categories);
      const categoriesIds = categories.map((category) => category.id);
      let categoryMediapaths = (
        await Promise.all(
          categories.map(async (category) => {
            return await mediaService.removeAllFor("category", category.id, {
              transaction,
            });
          }),
        )
      ).flat();

      await repo.deleteManyByUidd(ids, transaction);
      await mediaService.removeFilesFromDisk(categoryMediapaths);
      return categoriesIds;
    });
  } catch (error) {
    console.error("Error name:", error.name);
    console.error("Error message:", error.message);
    console.error("SQL:", error.sql);
    console.error("Original error:", error.original);
    throw error;
  }
  // await mediaService.removeFilesFromDisk(paths);
}
