import { prisma } from "../../shared/prisma.js";

export async function getAuthorDashboard(authorId: string, page: number, size: number) {
  const skip = (page - 1) * size;
  const where = { authorId, deletedAt: null };

  const [articles, total] = await Promise.all([
    prisma.article.findMany({
      where,
      select: {
        id: true,
        title: true,
        createdAt: true,
        analytics: {
          select: { viewCount: true }
        }
      },
      orderBy: { createdAt: "desc" },
      skip,
      take: size
    }),
    prisma.article.count({ where })
  ]);

  const rows = articles.map((article) => ({
    id: article.id,
    title: article.title,
    createdAt: article.createdAt,
    totalViews: article.analytics.reduce((sum: number, item: { viewCount: number }) => sum + item.viewCount, 0)
  }));

  return { rows, total };
}
