import { env } from "../../config/env.js";
import multer from "multer";
import {
  UniqueConstraintError,
  ForeignKeyConstraintError,
  ValidationError as SequelizeValidationError,
  ConnectionError,
} from "sequelize";
import {
  AppError,
  BadRequestError,
  ConflictError,
  ValidationError,
} from "../errors/app-error.js";

const camel = (s) => s.replace(/_([a-z])/g, (_, c) => c.toUpperCase());
// MySQL 8 ممكن يرجّع اسم الـ index بالشكل "clients.email" => ناخد الجزء الأخير ونحوّله camelCase
const fieldName = (path = "field") => camel(String(path).split(".").pop());
function normalize(err) {
  if (err instanceof AppError) return err;
  if (err instanceof multer.MulterError) {
    const messages = {
      LIMIT_FILE_SIZE: "File is too large",
      LIMIT_FILE_COUNT: "Too many files",
      LIMIT_UNEXPECTED_FILE: "Too many files or unexpected field name",
    };
    const message = messages[err.code] ?? err.message;
    return new ValidationError([
      { field: err.field ?? "file", in: "file", message },
    ]);
  }

  if (err instanceof UniqueConstraintError) {
    const errors = err.errors.map((e) => ({
      field: fieldName(e.path),
      in: "body",
      message: `${fieldName(e.path)} already exists`,
    }));
    return new ConflictError("Duplicate value", {
      code: "DUPLICATE_ENTRY",
      errors,
    });
  }
  if (err instanceof ForeignKeyConstraintError) {
    if (err.parent?.code?.startsWith("ER_ROW_IS_REFERENCED")) {
      return new ConflictError(
        "Cannot delete: record is in use by other records",
        { code: "RECORD_IN_USE" },
      );
    }
    return new ValidationError([
      {
        field: fieldName(err.fields?.[0] ?? "reference"),
        in: "body",
        message: "Referenced record does not exist",
      },
    ]);
  }
  if (err instanceof SequelizeValidationError) {
    return new ValidationError(
      err.errors.map((e) => ({
        field: fieldName(e.path),
        in: "body",
        message: e.message,
      })),
    );
  }
  if (err instanceof ConnectionError) {
    return new AppError("Service temporarily unavailable", 503, {
      code: "DB_UNAVAILABLE",
      isOperational: false,
    });
  }

  if (err.type === "entity.parse.failed")
    return new BadRequestError("Malformed JSON body");
  if (err.type === "entity.too.large")
    return new AppError("Payload too large", 413, {
      code: "PAYLOAD_TOO_LARGE",
    });

  return new AppError("Internal Server Error", 500, {
    code: "INTERNAL_ERROR",
    isOperational: false,
  });
}
export const errorHandler = (err, req, res, _next) => {
  const appError = normalize(err);
  // console.log(appError, err);
  if (!appError.isOperational) req.log.error({ err }, "Unhandled error");

  res.status(appError.statusCode).json({
    error: true,
    message: appError.message,
    code: appError.code,
    ...(appError.errors && { errors: appError.errors }),
    data: null,
    ...(!env.isProd && !appError.isOperational && { stack: err.stack }),
  });
};
