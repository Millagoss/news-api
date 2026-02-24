import { prisma } from "../../shared/prisma.js";

export async function recordReadLog(articleId: string, readerId: string | null): Promise<void> {
  await prisma.readLog.create({
    data: { articleId, readerId }
  });
}
