import cors from "cors";
import express from "express";
import helmet from "helmet";
import morgan from "morgan";
import { errorHandler, notFoundHandler } from "./middlewares/error-handler.js";
import { ok } from "./shared/api-response.js";

export const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

app.get("/health", (_req, res) => {
  res.status(200).json(ok("Service healthy", { status: "ok" }));
});

app.use(notFoundHandler);
app.use(errorHandler);
