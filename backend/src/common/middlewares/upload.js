import multer from "multer";
import { ValidationError } from "../errors/app-error.js";

const ALLOWED = ["image/jpeg", "image/png", "image/webp"];

export const uploadImage = (field = "avatar", { maxSizeMB = 2 } = {}) =>
  multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: maxSizeMB * 1024 * 1024, files: 1 },
    fileFilter: (_req, file, cb) =>
      ALLOWED.includes(file.mimetype)
        ? cb(null, true)
        : cb(
            new ValidationError([
              {
                field,
                in: "file",
                message: "Only JPG, PNG and WEBP images are allowed",
              },
            ]),
          ),
  }).single(field);
