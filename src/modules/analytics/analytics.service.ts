import { prisma } from "../../shared/prisma.js";

function utcDateOnly(date: Date): Date {
  const y = date.getUTCFullYear();
  const m = date.getUTCMonth();
  const d = date.getUTCDate();
  return new Date(Date.UTC(y, m, d));
}

export async function processDailyAnalyticsForDate(date: Date): Promise<void> {
  const start = utcDateOnly(date);
  const end = new Date(start);
  end.setUTCDate(end.getUTCDate() + 1);

  const grouped = await prisma.readLog.groupBy({
    by: ["articleId"],
    where: { readAt: { gte: start, lt: end } },
    _count: { _all: true }
  });

  for (const row of grouped) {
    await prisma.dailyAnalytics.upsert({
      where: {
        articleId_date: {
          articleId: row.articleId,
          date: start
        }
      },
      update: { viewCount: row._count._all },
      create: {
        articleId: row.articleId,
        date: start,
        viewCount: row._count._all
      }
    });
  }
}
