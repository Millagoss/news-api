import type { Request, Response } from "express";
import { AppError } from "../../shared/app-error.js";
import { ok, paginated } from "../../shared/api-response.js";
import { recordReadLog } from "../analytics/read-log.service.js";
import { shouldTrackRead } from "../analytics/read-throttle.service.js";
import {
  createArticle,
  getPublicArticleDetail,
  listMyArticles,
  listPublicArticles,
  softDeleteArticle,
  updateArticle
} from "./article.service.js";

function authOrThrow(req: Request): { userId: string } {
  if (!req.auth) throw new AppError("Unauthorized", 401, ["Authentication required"]);
  return { userId: req.auth.userId };
}

export async function createArticleHandler(req: Request, res: Response): Promise<void> {
  const { userId } = authOrThrow(req);
  const article = await createArticle(userId, req.body);
  res.status(201).json(ok("Article created", article));
}

export async function updateArticleHandler(req: Request, res: Response): Promise<void> {
  const { userId } = authOrThrow(req);
  const { id } = req.params as { id: string };
  const article = await updateArticle(userId, id, req.body);
  res.status(200).json(ok("Article updated", article));
}

export async function deleteArticleHandler(req: Request, res: Response): Promise<void> {
  const { userId } = authOrThrow(req);
  const { id } = req.params as { id: string };
  await softDeleteArticle(userId, id);
  res.status(200).json(ok("Article deleted", null));
}

export async function myArticlesHandler(req: Request, res: Response): Promise<void> {
  const { userId } = authOrThrow(req);
  const queryRaw = req.query as Record<string, string | undefined>;
  const query = {
    page: Number(queryRaw.page ?? 1),
    size: Number(queryRaw.size ?? 10),
    deleted: (queryRaw.deleted as "exclude" | "include" | "only" | undefined) ?? "exclude"
  };
  const { rows, total } = await listMyArticles(userId, query);
  res
    .status(200)
    .json(paginated("Author articles", rows, query.page, query.size, total));
}

export async function publicArticlesHandler(req: Request, res: Response): Promise<void> {
  const queryRaw = req.query as Record<string, string | undefined>;
  const query = {
    page: Number(queryRaw.page ?? 1),
    size: Number(queryRaw.size ?? 10),
    category: queryRaw.category,
    author: queryRaw.author,
    q: queryRaw.q
  };
  const { rows, total } = await listPublicArticles(query);
  res.status(200).json(paginated("Public feed", rows, query.page, query.size, total));
}

export async function publicArticleDetailHandler(req: Request, res: Response): Promise<void> {
  const { id } = req.params as { id: string };
  const article = await getPublicArticleDetail(id);
  const readerId = req.auth?.userId ?? null;
  const allowTrack = await shouldTrackRead({
    articleId: article.id,
    userId: readerId,
    ip: req.ip ?? "unknown",
    userAgent: req.headers["user-agent"] ?? "unknown"
  });
  if (allowTrack) {
    void recordReadLog(article.id, readerId).catch(() => {});
  }

  res.status(200).json(ok("Article details", article));
}
