import { sequelize } from "../../config/database.js";
import { logger } from "../../config/logger.js";
import {
  NotFoundError,
  ValidationError,
} from "../../common/errors/app-error.js";
import * as storage from "../../common/storage/storage.service.js";
import * as repo from "./media.repository.js";

const FOLDERS = { category: "categories", product: "products" };

// 2) حفظ الـ records جوه transaction جاية من برا
export async function createRecords({ type, ownerId, saved, transaction }) {
  const start = (await repo.maxPosition(type, ownerId, { transaction })) + 1;

  await repo.createMany(
    saved.map(({ image, path }, i) => ({
      mediableType: type,
      mediableId: ownerId,
      path,
      mimeType: image.mime,
      size: image.size,
      position: start + i,
    })),
    { transaction },
  );
}
export async function updateAlt({ type, ownerId, mediaUuid, alt }) {
  const media = await repo.findOne(type, ownerId, mediaUuid);
  if (!media) throw new NotFoundError("Image not found");
  await media.update({ alt });
  return repo.findByOwner(type, ownerId);
}

export async function reorder({ type, ownerId, order }) {
  const current = await repo.findByOwner(type, ownerId);
  const byUuid = new Map(current.map((media) => [media.uuid, media]));
  const exactlyTheSameSet =
    order.length === byUuid.size &&
    new Set(order).size === order.length &&
    order.every((u) => byUuid.has(u));
  if (!exactlyTheSameSet) {
    throw new ValidationError([
      {
        field: "order",
        in: "body",
        message: "order must list every image of this item exactly once",
      },
    ]);
  }

  await sequelize.transaction(async (transaction) => {
    for (const [position, uuid] of order.entries()) {
      await repo.updatePosition(byUuid.get(uuid).id, position, { transaction });
    }
  });
  return repo.findByOwner(type, ownerId);
}

export async function removeAllFor(type, ownerId, { transaction }) {
  const rows = await repo.findByOwner(type, ownerId, { transaction });
  await repo.destroyAllByOwner(type, ownerId, { transaction });
  return rows.map((media) => media.path);
}
export async function removeRecords(ids, options = {}) {
  // console.log(ids);
  const rows = await repo.deleteMany(ids, options);
  return rows;
}
export async function findByOwner(type, ownerId, options = {}) {
  const rows = await repo.findByOwner(type, ownerId, options);
  return rows;
}

//=========================>Media on Disk Only <===============================//
export async function removeFilesFromDisk(paths) {
  await Promise.all(
    paths.map((path) =>
      storage
        .remove(path)
        .catch((err) => logger.warn({ err, path }, "Failed to delete file")),
    ),
  );
}
//========================>save Images On Disk Only storage.save only <===============================//
export async function saveImagesOnDisk(type, files) {
  //=======================>inspectImage  للفحص واستخراج الداتا فقط<===================//
  const images = await Promise.all(
    files.map((file) => storage.inspectImage(file)),
  );

  const saved = [];
  try {
    for (const image of images)
      saved.push({
        image,
        path: await storage.save(image, FOLDERS[type]),
      });
  } catch (err) {
    // await removeImages(saved); // لو صورة فشلت امسح اللي اتحفظ قبلها
    await removeFilesFromDisk(saved.map(({ path }) => path));
    throw err;
  }
  //array of img pathes
  return saved;
}

// const imageError = (message) =>
//   new ValidationError([{ field: "images", in: "file", message }]);

// export const removeImages = (saved) =>
//   removeFiles(saved.map(({ path }) => path));

// export async function attach({ type, ownerId, files = [], maxImages }) {
//   if (!files.length) throw imageError("At least one image is required");

//   const existing = await repo.countByOwner(type, ownerId);
//   if (existing + files.length > maxImages) {
//     throw imageError(
//       `Maximum ${maxImages} images allowed (currently ${existing})`,
//     );
//   }
//   // 1) فحص المحتوى الحقيقي (magic bytes) مش الـ mimetype اللي العميل بعته. مفيش كتابة هنا.
//   const images = await Promise.all(
//     //validate each file and return an object with buffer, ext, mime, size
//     files.map((file) => storage.inspectImage(file)),
//   );

//   const saved = [];
//   try {
//     for (const image of images)
//       saved.push({ image, path: await storage.save(image, FOLDERS[type]) });

//     await sequelize.transaction(async (transaction) => {
//       const start =
//         (await repo.maxPosition(type, ownerId, { transaction })) + 1;
//       await repo.createMany(
//         saved.map(({ image, path }, i) => ({
//           mediableType: type,
//           mediableId: ownerId,
//           path,
//           mimeType: image.mime,
//           size: image.size,
//           position: start + i,
//         })),
//         { transaction },
//       );
//     });
//   } catch (err) {
//     await removeFiles(saved.map(({ path }) => path));
//     throw err;
//   }
//   return repo.findByOwner(type, ownerId);
// }

// export async function detach({ type, ownerId, mediaUuid }) {
//   const media = await repo.findOne(type, ownerId, mediaUuid);
//   if (!media) throw new NotFoundError("Image not found");
//   await media.destroy();
//   await removeFiles([media.path]);
//   return repo.findByOwner(type, ownerId);
// }
