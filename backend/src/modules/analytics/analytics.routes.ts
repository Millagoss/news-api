import { Router } from "express";
import { requireRole } from "../../middlewares/auth.js";
import { triggerAnalyticsHandler } from "./analytics.controller.js";

export const analyticsRouter = Router();

analyticsRouter.post("/run", requireRole("author"), triggerAnalyticsHandler);
