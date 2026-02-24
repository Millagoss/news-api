import { ArticleStatus, Prisma } from "@prisma/client";
import { AppError } from "../../shared/app-error.js";
import { prisma } from "../../shared/prisma.js";

type PageInput = { page: number; size: number };

function pagination(input: PageInput): { skip: number; take: number } {
  return { skip: (input.page - 1) * input.size, take: input.size };
}

async function getOwnedArticleOrThrow(articleId: string, authorId: string) {
  const article = await prisma.article.findUnique({ where: { id: articleId } });
  if (!article || article.authorId !== authorId) {
    throw new AppError("Forbidden", 403, ["Forbidden"]);
  }
  return article;
}

export async function createArticle(authorId: string, data: Prisma.ArticleCreateInput) {
  return prisma.article.create({
    data: {
      title: data.title,
      content: data.content,
      category: data.category,
      status: (data.status as ArticleStatus | undefined) ?? "Draft",
      author: { connect: { id: authorId } }
    }
  });
}

export async function updateArticle(authorId: string, id: string, data: Prisma.ArticleUpdateInput) {
  await getOwnedArticleOrThrow(id, authorId);
  return prisma.article.update({
    where: { id },
    data
  });
}

export async function softDeleteArticle(authorId: string, id: string) {
  await getOwnedArticleOrThrow(id, authorId);
  return prisma.article.update({
    where: { id },
    data: { deletedAt: new Date() }
  });
}

export async function listMyArticles(authorId: string, input: PageInput & { deleted: "exclude" | "include" | "only" }) {
  const where: Prisma.ArticleWhereInput = { authorId };
  if (input.deleted === "exclude") where.deletedAt = null;
  if (input.deleted === "only") where.deletedAt = { not: null };

  const [rows, total] = await Promise.all([
    prisma.article.findMany({
      where,
      orderBy: { createdAt: "desc" },
      ...pagination(input)
    }),
    prisma.article.count({ where })
  ]);

  return { rows, total };
}

export async function listPublicArticles(input: PageInput & { category?: string; author?: string; q?: string }) {
  const where: Prisma.ArticleWhereInput = {
    status: "Published",
    deletedAt: null,
    ...(input.category ? { category: input.category } : {}),
    ...(input.q ? { title: { contains: input.q, mode: "insensitive" } } : {}),
    ...(input.author
      ? {
          author: {
            name: { contains: input.author, mode: "insensitive" }
          }
        }
      : {})
  };

  const [rows, total] = await Promise.all([
    prisma.article.findMany({
      where,
      include: { author: { select: { id: true, name: true } } },
      orderBy: { createdAt: "desc" },
      ...pagination(input)
    }),
    prisma.article.count({ where })
  ]);

  return { rows, total };
}

export async function getPublicArticleDetail(id: string) {
  const article = await prisma.article.findUnique({
    where: { id },
    include: { author: { select: { id: true, name: true } } }
  });

  if (!article || article.deletedAt) {
    throw new AppError("News article no longer available", 404, ["News article no longer available"]);
  }
  if (article.status !== "Published") {
    throw new AppError("Not Found", 404, ["Article not found"]);
  }

  return article;
}
