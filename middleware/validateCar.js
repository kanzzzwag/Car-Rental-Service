import { validationFailed } from "../errors/HttpError.js";

const CATEGORIES = ["Economy", "Sedan", "SUV", "Minivan", "Luxury", "Electric"];
const PROTECTED_FIELDS = ["id", "addedAt"];
const REQUIRED_FIELDS = [
  "brand",
  "model",
  "year",
  "category",
  "pricePerDay",
  "available",
];
const MIN_YEAR = 1950;
const MAX_YEAR = new Date().getFullYear() + 1;
const MAX_PRICE = 1000000;

function checkText(label, value) {
  if (typeof value !== "string") return `${label} must be a string`;
  if (value.trim() === "") return `${label} must not be empty`;
  if (value.length > 50) return `${label} must be at most 50 characters`;
  return null;
}

const RULES = {
  brand: (value) => checkText("Brand", value),
  model: (value) => checkText("Model", value),
  year(value) {
    if (!Number.isInteger(value)) return "Year must be a whole number";
    if (value < MIN_YEAR || value > MAX_YEAR)
      return `Year must be between ${MIN_YEAR} and ${MAX_YEAR}`;
    return null;
  },
  category(value) {
    if (!CATEGORIES.includes(value))
      return `Category must be one of: ${CATEGORIES.join(", ")}`;
    return null;
  },
  pricePerDay(value) {
    if (typeof value !== "number" || Number.isNaN(value))
      return "Price per day must be a number";
    if (value <= 0) return "Price per day must be greater than zero";
    if (value > MAX_PRICE) return `Price per day must not exceed ${MAX_PRICE}`;
    return null;
  },
  available(value) {
    if (typeof value !== "boolean") return "Available must be true or false";
    return null;
  },
  features(value) {
    if (!Array.isArray(value)) return "Features must be an array";
    if (
      !value.every((item) => typeof item === "string" && item.trim() !== "")
    ) {
      return "Every feature must be a non-empty string";
    }
    return null;
  },
};

export function validateCar(mode) {
  return (req, res, next) => {
    const body = req.body;

    if (typeof body !== "object" || body === null || Array.isArray(body)) {
      return next(
        validationFailed([
          { field: "body", message: "Request body must be a JSON object" },
        ]),
      );
    }

    const details = [];

    for (const field of Object.keys(body)) {
      if (PROTECTED_FIELDS.includes(field)) {
        details.push({
          field,
          message: `Field "${field}" cannot be set or changed`,
        });
      } else if (!(field in RULES)) {
        details.push({ field, message: `Unknown field "${field}"` });
      }
    }

    if (mode === "partial" && Object.keys(body).length === 0) {
      details.push({
        field: "body",
        message: "At least one field must be provided",
      });
    }

    for (const [field, check] of Object.entries(RULES)) {
      const value = body[field];

      if (value === undefined) {
        if (mode === "full" && REQUIRED_FIELDS.includes(field)) {
          details.push({ field, message: `${field} is required` });
        }
        continue;
      }

      const message = check(value);
      if (message) details.push({ field, message });
    }

    if (details.length > 0) {
      return next(validationFailed(details));
    }
    next();
  };
}
