import { randomUUID } from "node:crypto";
import { mkdir, writeFile, rm } from "node:fs/promises";
import path from "node:path";
import { fileTypeFromBuffer } from "file-type";
import { env } from "../../config/env.js";
import { ValidationError } from "../errors/app-error.js";

const ALLOWED = new Set(["image/jpeg", "image/png", "image/webp"]);
export const uploadsRoot = path.resolve(env.UPLOAD_DIR);

// 1) فحص المحتوى الحقيقي (magic bytes) مش الـ mimetype اللي العميل بعته. مفيش كتابة هنا.
export async function inspectImage(file) {
  const type = await fileTypeFromBuffer(file.buffer);
  if (!type || !ALLOWED.has(type.mime)) {
    throw new ValidationError([
      {
        field: file.fieldname,
        in: "file",
        message: "Only JPG, PNG and WEBP images are allowed",
      },
    ]);
  }
  return {
    buffer: file.buffer,
    ext: type.ext,
    mime: type.mime,
    size: file.size,
  };
}

// 2) الحفظ: بيتنادى بعد ما كل حاجة تعدّي. اسم الملف عشوائي (مش اسم العميل => مفيش path traversal).
export async function save(image, folder) {
  const key = `${folder}/${randomUUID()}.${image.ext}`;
  const full = path.join(uploadsRoot, key);
  await mkdir(path.dirname(full), { recursive: true });
  await writeFile(full, image.buffer);
  return key;
}

// 3) rollback لو حصل خطأ بعد الحفظ
export const remove = (key) =>
  key ? rm(path.join(uploadsRoot, key), { force: true }) : undefined;

export const urlFor = (key) =>
  key ? `${env.PUBLIC_URL}/uploads/${key}` : null;
