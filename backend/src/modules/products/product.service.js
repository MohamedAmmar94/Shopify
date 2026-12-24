import * as repo from "./product.repository.js";
import { explicitSlug, uniqueSlug } from "../../common/utils/slugify.js";
import * as mediaService from "../media/media.service.js";
import { sequelize } from "../../config/database.js";
import * as categoryRepo from "../categories/category.repository.js";
const slugExists = (slug, excludeId) => repo.slugExists(slug, excludeId);

export async function listForAdmin(options = {}) {
  //هنا استقبل فى نسخه جديده
  //   console.log('services',{ ...options });
  const res = await repo.List(options);
  //   console.log("service list", res);
  return res;
}
export async function listForGlobal(options = {}) {
  const res = await repo.List({ ...options, where: { isActive: 1 } });
  return res;
}
export const show = (uuid) => {
  return repo.findByUuid(uuid);
};
export const showForGlobal = (uuid) => {
  return repo.findByUuid(uuid, { where: { isActive: 1 } });
};
export const StoreForAdmin = async ({
  slug,
  files = [],
  category_id,
  ...data
}) => {
  // upload image  - transaction save product save media row  return / any exception delete images
  const finalSlug = slug
    ? await explicitSlug(slug, slugExists)
    : await uniqueSlug(data.sku, slugExists);

  const category = await categoryRepo.findByUuid(category_id);
  if (!category) throw parentError(" category does not exist");
  data.category_id = category.id;

  const savedMedia = await mediaService.saveImagesOnDisk("product", files);

  let product;

  try {
    product = await sequelize.transaction(async (transaction) => {
      const created = await repo.store(
        { ...data, slug: finalSlug },
        { transaction },
      );
      if (savedMedia.length) {
        await mediaService.createRecords({
          type: "product",
          ownerId: created.id,
          saved: savedMedia,
          transaction,
        });
      }
      return created;
    });
  } catch (error) {
    // console.log("Error name:", error.name);
    // console.log("Error message:", error.message);
    // console.log("SQL Message:", error.original?.sqlMessage);
    // console.log("SQL:", error.sql);
    // console.log("Parameters:", error.parameters);

    await mediaService.removeFilesFromDisk(savedMedia.map(({ path }) => path)); // الـ rollback بيحصل لوحده، إحنا بنمسح الملفات بس

    throw error;
  }
  return repo.findByUuid(product.uuid);
};
export const UpdateForAdmin = async (
  uuid,
  files = [],
  { slug, category_id, keepImages, ...data },
) => {
  const product = await repo.findByUuid(uuid);
  if (!product) throw parentError(" product does not exist");
  // console.log(slug, category_id, keepImages);
  if (category_id !== undefined) {
    const category = await categoryRepo.findByUuid(category_id);
    if (!category) throw parentError(" category does not exist");
    data.category_id = category.id;
  }

  if (slug !== undefined)
    data.slug = await explicitSlug(slug, slugExists, product.id);
  // const existing = await mediaService.findByOwner("product", product.id);
  const existing = await product.images;
  // console.log(existing);
  const removed = keepImages
    ? existing.filter((m) => !keepImages.includes(m.uuid))
    : [];
  if (existing.length - removed.length + files.length > 8)
    throw new ValidationError([
      { field: "images", in: "body", message: "Maximum 8 images allowed" },
    ]);

  const savedMedia = await mediaService.saveImagesOnDisk("product", files);
  // console.log(savedMedia);
  try {
    await sequelize.transaction(async (transaction) => {
      await repo.updateUsingUuid(uuid, data, transaction);
      if (removed.length) {
        await mediaService.removeRecords(
          removed.map((m) => m.id),
          { transaction },
        );
        // console.log("remove media row success ");
      }
      if (savedMedia.length) {
        await mediaService.createRecords({
          type: "product",
          ownerId: product.id,
          saved: savedMedia,
          transaction,
        });
      }
    });
  } catch (error) {
    await mediaService.removeFilesFromDisk(savedMedia.map(({ path }) => path)); // امسح الجديد بس
    throw error;
  }
  await mediaService.removeFilesFromDisk(removed.map((m) => m.path)); // امسح القديم

  return repo.findByUuid(uuid);
};
export const deleteForAdmin = async (uuid) => {
  const product = await repo.findByUuid(uuid);
  if (product === undefined) {
    throw parentError(" product does not exist");
  }
  try {
    await sequelize.transaction(async (transaction) => {
      let productMediapaths = await mediaService.removeAllFor(
        "product",
        product.id,
        {
          transaction,
        },
      );
      await repo.deleteByUidd(uuid, { transaction });
      await mediaService.removeFilesFromDisk(productMediapaths);
      return uuid;
    });
  } catch (error) {
    console.log(error);
    throw error;
  }
};
export const deleteManyForAdmin = async (uuids) => {
  const products = await repo.findManyByUuid(uuids);

  if (products === undefined) {
    throw parentError(" product does not exist");
  }

  const productsIds = products.map((product) => product.uuid);
  // console.log("productsIds", productsIds);
  const productMediapaths = [];
  try {
    await sequelize.transaction(async (transaction) => {
      for (const product of products) {
        const paths = await mediaService.removeAllFor("product", product.id, {
          transaction,
        });

        productMediapaths.push(...paths);
      }

      await repo.deleteManyByUidd(uuids, { transaction });
      // console.log(uuids);
      // throw "error";
    });
  } catch (error) {
    throw error;
  }
  console.log(productMediapaths.length);
  if (productMediapaths.length) {
    await mediaService.removeFilesFromDisk(productMediapaths);
  }
  return productsIds;
  // console.log(products);
};
