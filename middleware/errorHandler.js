import { HttpError } from "../errors/HttpError.js";

export function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  if (err.type === "entity.parse.failed") {
    return res.status(400).json({
      error: "Bad Request",
      message: "Request body contains invalid JSON",
      requestId: req.id,
    });
  }

  if (err instanceof HttpError) {
    const body = { error: err.error, message: err.message, requestId: req.id };
    if (err.details) body.details = err.details;
    return res.status(err.status).json(body);
  }

  console.error(`[${req.id}] Unexpected error:`, err);
  res.status(500).json({
    error: "Internal Server Error",
    message: "Something went wrong on the server",
    requestId: req.id,
  });
}
