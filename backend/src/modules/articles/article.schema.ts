import { z } from "zod";

export const paginationSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  size: z.coerce.number().int().positive().max(100).default(10)
});

export const articleCreateSchema = z.object({
  title: z.string().min(1).max(150),
  content: z.string().min(50),
  category: z.string().min(1),
  status: z.enum(["Draft", "Published"]).optional().default("Draft")
});

export const articleUpdateSchema = z.object({
  title: z.string().min(1).max(150).optional(),
  content: z.string().min(50).optional(),
  category: z.string().min(1).optional(),
  status: z.enum(["Draft", "Published"]).optional()
});

export const idParamSchema = z.object({
  id: z.string().uuid()
});

export const myArticlesQuerySchema = paginationSchema.extend({
  deleted: z.enum(["exclude", "include", "only"]).optional().default("exclude")
});

export const publicFeedQuerySchema = paginationSchema.extend({
  category: z.string().optional(),
  author: z.string().optional(),
  q: z.string().optional()
});
