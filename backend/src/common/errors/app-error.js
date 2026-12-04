// Operational errors = أخطاء متوقعة (400/401/404/422...) بنرجعها للعميل بأمان.
// أي حاجة غيرها = bug، بنرجع 500 عام ونلوجها.
export class AppError extends Error {
  constructor(
    message,
    statusCode = 500,
    { code, errors, isOperational = true } = {},
  ) {
    super(message);
    this.name = this.constructor.name;
    this.statusCode = statusCode;
    this.code = code;
    this.errors = errors;
    this.isOperational = isOperational;
    Error.captureStackTrace?.(this, this.constructor);
  }
}
export class BadRequestError extends AppError {
  constructor(message = "Bad request", o) {
    super(message, 400, { code: "BAD_REQUEST", ...o });
  }
}
export class UnauthorizedError extends AppError {
  constructor(message = "Unauthenticated", o) {
    super(message, 401, { code: "UNAUTHENTICATED", ...o });
  }
}
export class ForbiddenError extends AppError {
  constructor(message = "Forbidden", o) {
    super(message, 403, { code: "FORBIDDEN", ...o });
  }
}
export class NotFoundError extends AppError {
  constructor(message = "Not found", o) {
    super(message, 404, { code: "NOT_FOUND", ...o });
  }
}
export class ConflictError extends AppError {
  constructor(message = "Conflict", o) {
    super(message, 409, { code: "CONFLICT", ...o });
  }
}
export class ValidationError extends AppError {
  // errors: [{ field, in, message }]
  constructor(errors = [], message = "Validation failed") {
    console.log("VALIDATION_ERROR", errors);
    super(message, 422, { code: "VALIDATION_ERROR", errors });
  }
}
