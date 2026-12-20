import express from "express";
import path from "node:path";
import carsRouter from "./routes/cars.routes.js";
import { requestId } from "./middleware/requestId.js";
import { logger } from "./middleware/logger.js";
import { notFound } from "./middleware/notFound.js";
import { errorHandler } from "./middleware/errorHandler.js";

const PUBLIC_DIR = path.join(import.meta.dirname, "public");

const app = express();

app.use(requestId);
app.use(logger);
app.use(express.json());
app.use(express.static(PUBLIC_DIR, { index: false }));

app.get("/", (req, res) => {
  res.sendFile(path.join(PUBLIC_DIR, "index.html"));
});

app.use("/api/cars", carsRouter);

app.use(notFound);
app.use(errorHandler);

export default app;
