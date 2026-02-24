import cors from "cors";
import express from "express";
import helmet from "helmet";
import morgan from "morgan";
import { authRouter } from "./modules/auth/auth.routes.js";
import { analyticsRouter } from "./modules/analytics/analytics.routes.js";
import { articleRouter } from "./modules/articles/article.routes.js";
import { dashboardRouter } from "./modules/dashboard/dashboard.routes.js";
import { attachAuth } from "./middlewares/auth.js";
import { errorHandler, notFoundHandler } from "./middlewares/error-handler.js";
import { ok } from "./shared/api-response.js";

export const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(morgan("dev"));
app.use(attachAuth);

app.get("/health", (_req, res) => {
  res.status(200).json(ok("Service healthy", { status: "ok" }));
});

app.use("/auth", authRouter);
app.use("/articles", articleRouter);
app.use("/author/dashboard", dashboardRouter);
app.use("/analytics", analyticsRouter);

app.use(notFoundHandler);
app.use(errorHandler);
