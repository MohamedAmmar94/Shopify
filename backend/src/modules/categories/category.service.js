import { sequelize } from "../../config/database.js";
import {
  ConflictError,
  NotFoundError,
  ValidationError,
} from "../../common/errors/app-error.js";
import { slugify } from "../../common/utils/slugify.js";
import { buildMeta } from "../../common/utils/paginate.js";
import * as mediaService from "../media/media.service.js";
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

async function uniqueSlug(base) {
  const root = slugify(base) || "category";
  let slug = root;
  for (let n = 2; await repo.slugExists(slug); n++) slug = `${root}-${n}`;
  return slug;
}

async function explicitSlug(slug, excludeId) {
  if (await repo.slugExists(slug, excludeId)) {
    throw new ConflictError("Slug already used", {
      code: "SLUG_TAKEN",
      errors: [{ field: "slug", in: "body", message: "slug already used" }],
    });
  }
  return slug;
}

export async function create({ parentId, slug, ...data }) {
  const parent = await resolveParent(parentId);
  const category = await repo.create({
    ...data,
    slug: slug ? await explicitSlug(slug) : await uniqueSlug(data.name),
    parentId: parent?.id ?? null,
  });
  return repo.findByUuid(category.uuid);
}

export async function update(uuid, { parentId, slug, ...changes }) {
  const category = await repo.findPlainByUuid(uuid);
  if (!category) throw notFound();

  if (parentId !== undefined) {
    const parent = await resolveParent(parentId);
    if (parent) await assertNoCycle(category, parent);
    changes.parentId = parent?.id ?? null;
  }
  if (slug !== undefined) changes.slug = await explicitSlug(slug, category.id);

  await category.update(changes);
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
  await mediaService.removeFiles(paths);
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
