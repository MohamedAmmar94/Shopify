import multer from "multer";
import { ValidationError } from "../errors/app-error.js";

const ALLOWED = ["image/jpeg", "image/png"];

const buildUpload = (limits) =>
  multer({
    storage: multer.memoryStorage(),
    limits,
    fileFilter: (_req, file, cb) => {
      return ALLOWED.includes(file.mimetype)
        ? cb(null, true)
        : cb(
            new ValidationError([
              {
                field: file.fieldname,
                in: "file",
                message: "Only JPG, PNG and WEBP images are allowed",
              },
            ]),
          );
    },
  });
const megabytes = (n) => n * 1024 * 1024;
export const uploadImage = (field = "avatar", { maxSizeMB = 2 } = {}) =>
  buildUpload({ fileSize: megabytes(maxSizeMB), files: 1 }).single(field);

export const uploadImages = (
  field = "images",
  { maxCount = 8, maxSizeMB = 2 } = {},
) =>
  buildUpload({ fileSize: megabytes(maxSizeMB), files: maxCount }).array(
    field,
    maxCount,
  );
