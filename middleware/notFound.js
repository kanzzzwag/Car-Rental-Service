import { notFound as notFoundError } from "../errors/HttpError.js";

export function notFound(req, res, next) {
  if (req.originalUrl.startsWith("/api")) {
    return next(
      notFoundError(`Route ${req.method} ${req.originalUrl} does not exist`),
    );
  }
  res
    .status(404)
    .send('<h1>404 Not Found</h1><p><a href="/">Go to home page</a></p>');
}
