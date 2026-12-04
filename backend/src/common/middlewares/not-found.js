//for unknown routes
import { NotFoundError } from "../errors/app-error.js";
export const notFound = (req, _res, next) => {
  console.log("Route not found");

  next(new NotFoundError(`Route ${req.method} ${req.originalUrl} not founss`));
};
