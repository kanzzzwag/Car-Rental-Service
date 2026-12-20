export class HttpError extends Error {
  constructor(status, error, message, details) {
    super(message);
    this.status = status;
    this.error = error;
    this.details = details;
  }
}

export const notFound = (message) => new HttpError(404, "Not Found", message);
export const badRequest = (message, details) =>
  new HttpError(400, "Bad Request", message, details);
export const conflict = (message) => new HttpError(409, "Conflict", message);

export const validationFailed = (details) =>
  new HttpError(
    400,
    "Validation failed",
    "Request body contains invalid fields",
    details,
  );
