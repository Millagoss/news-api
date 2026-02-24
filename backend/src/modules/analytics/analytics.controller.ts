import type { Request, Response } from "express";
import { ok } from "../../shared/api-response.js";
import { processDailyAnalyticsForDate } from "./analytics.service.js";

export async function triggerAnalyticsHandler(_req: Request, res: Response): Promise<void> {
  const yesterday = new Date();
  yesterday.setUTCDate(yesterday.getUTCDate() - 1);
  await processDailyAnalyticsForDate(yesterday);
  res.status(200).json(ok("Analytics aggregation completed", null));
}
