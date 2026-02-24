import request from "supertest";
import type { Express } from "express";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

process.env.NODE_ENV = "test";
process.env.PORT = "3000";
process.env.DATABASE_URL = "postgresql://test:test@localhost:5432/test";
process.env.JWT_SECRET = "supersecretjwt";
process.env.JWT_EXPIRES_IN = "24h";
const prismaMock = {
  user: {
    create: vi.fn(),
    findUnique: vi.fn()
  },
  article: {
    findUnique: vi.fn(),
    findMany: vi.fn(),
    count: vi.fn(),
    create: vi.fn(),
    update: vi.fn()
  },
  readLog: {
    create: vi.fn(),
    groupBy: vi.fn()
  },
  dailyAnalytics: {
    upsert: vi.fn()
  }
};

vi.mock("../src/shared/prisma.js", () => ({
  prisma: prismaMock
}));

let app: Express;
let signToken: (payload: { sub: string; role: "author" | "reader" }) => string;

describe("News API", () => {
  beforeAll(async () => {
    ({ app } = await import("../src/app.js"));
    ({ signToken } = await import("../src/shared/jwt.js"));
  });

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("rejects weak password on signup", async () => {
    const res = await request(app).post("/auth/signup").send({
      name: "Alice Doe",
      email: "alice@example.com",
      password: "weak",
      role: "author"
    });

    expect(res.status).toBe(400);
    expect(res.body.Success).toBe(false);
  });

  it("returns conflict when email already exists", async () => {
    prismaMock.user.create.mockRejectedValueOnce({ code: "P2002" });

    const res = await request(app).post("/auth/signup").send({
      name: "Alice Doe",
      email: "alice@example.com",
      password: "Strong@123",
      role: "author"
    });

    expect(res.status).toBe(409);
    expect(res.body.Errors).toContain("Email already exists");
  });

  it("denies author route for reader token", async () => {
    const readerToken = signToken({ sub: "reader-id", role: "reader" });
    const res = await request(app)
      .post("/articles")
      .set("Authorization", `Bearer ${readerToken}`)
      .send({
        title: "Test title",
        content: "x".repeat(60),
        category: "Tech",
        status: "Draft"
      });

    expect(res.status).toBe(403);
    expect(res.body.Message).toBe("Forbidden");
  });

  it("returns paginated public feed with filters", async () => {
    prismaMock.article.findMany.mockResolvedValueOnce([]);
    prismaMock.article.count.mockResolvedValueOnce(0);

    const res = await request(app).get("/articles?category=Tech&q=Node&page=1&size=10");
    if (res.status !== 200) {
      throw new Error(`Unexpected status ${res.status}: ${JSON.stringify(res.body)}`);
    }
    expect(res.status).toBe(200);
    expect(res.body.Success).toBe(true);
    expect(res.body.PageNumber).toBe(1);
    expect(prismaMock.article.findMany).toHaveBeenCalledTimes(1);
  });
});
