import express from "express";
import * as controller from "../controllers/cars.controller.js";
import { validateCar } from "../middleware/validateCar.js";
import { methodNotAllowed } from "../middleware/methodNotAllowed.js";

const router = express.Router();

router
  .route("/")
  .get(controller.getCars)
  .post(validateCar("full"), controller.createCar)
  .all(methodNotAllowed(["GET", "POST"]));

router
  .route("/stats")
  .get(controller.getStats)
  .all(methodNotAllowed(["GET"]));

router
  .route("/:id")
  .get(controller.getCarById)
  .put(validateCar("full"), controller.replaceCar)
  .patch(validateCar("partial"), controller.updateCar)
  .delete(controller.deleteCar)
  .all(methodNotAllowed(["GET", "PUT", "PATCH", "DELETE"]));

export default router;
