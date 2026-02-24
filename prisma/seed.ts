import { PrismaClient } from "@prisma/client";
import argon2 from "argon2";

const prisma = new PrismaClient();

async function main(): Promise<void> {
  const pass = await argon2.hash("Author@123");

  await prisma.user.upsert({
    where: { email: "author@example.com" },
    update: {},
    create: {
      name: "Author User",
      email: "author@example.com",
      password: pass,
      role: "author"
    }
  });

  await prisma.user.upsert({
    where: { email: "reader@example.com" },
    update: {},
    create: {
      name: "Reader User",
      email: "reader@example.com",
      password: pass,
      role: "reader"
    }
  });
}

void main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
