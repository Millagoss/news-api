import { Router } from "express";
import { requireRole } from "../../middlewares/auth.js";
import { validate } from "../../middlewares/validate.js";
import { authorDashboardHandler } from "./dashboard.controller.js";
import { dashboardQuerySchema } from "./dashboard.schema.js";

export const dashboardRouter = Router();

dashboardRouter.get("/", requireRole("author"), validate(dashboardQuerySchema, "query"), authorDashboardHandler);
