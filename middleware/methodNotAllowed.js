import { HttpError } from "../errors/HttpError.js";

export function methodNotAllowed(allowedMethods) {
  return (req, res, next) => {
    res.setHeader("Allow", allowedMethods.join(", "));
    next(
      new HttpError(
        405,
        "Method Not Allowed",
        `Method ${req.method} is not allowed on ${req.originalUrl}`,
      ),
    );
  };
}
