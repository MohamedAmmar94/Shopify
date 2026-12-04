import { ValidationError } from "../errors/app-error.js";

export const validate = (schemas) => (req, _res, next) => {
  const errors = [];
  const validated = {};
  // console.log(req);
  for (const part of ["params", "query", "body"]) {
    if (!schemas[part]) continue;

    const result = schemas[part].safeParse(req[part] ?? {});
    if (result.success) {
      validated[part] = result.data;
    } else {
      for (const issue of result.error.issues) {
        errors.push({
          field: issue.path.join(".") || part,
          in: part,
          message: issue.message,
        });
      }
    }
  }
  if (errors.length) return next(new ValidationError(errors));

  req.validated = validated;
  next();
};
