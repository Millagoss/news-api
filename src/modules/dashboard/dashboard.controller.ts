import type { Request, Response } from "express";
import { AppError } from "../../shared/app-error.js";
import { paginated } from "../../shared/api-response.js";
import { getAuthorDashboard } from "./dashboard.service.js";

export async function authorDashboardHandler(req: Request, res: Response): Promise<void> {
  if (!req.auth) {
    throw new AppError("Unauthorized", 401, ["Authentication required"]);
  }
  const queryRaw = req.query as Record<string, string | undefined>;
  const query = {
    page: Number(queryRaw.page ?? 1),
    size: Number(queryRaw.size ?? 10)
  };
  const { rows, total } = await getAuthorDashboard(req.auth.userId, query.page, query.size);
  res.status(200).json(paginated("Author dashboard", rows, query.page, query.size, total));
}
