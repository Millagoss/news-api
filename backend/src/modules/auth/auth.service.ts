import { Prisma } from "@prisma/client";
import { AppError } from "../../shared/app-error.js";
import { signToken } from "../../shared/jwt.js";
import { hashPassword, verifyPassword } from "../../shared/password.js";
import { prisma } from "../../shared/prisma.js";

type SignupInput = {
  name: string;
  email: string;
  password: string;
  role: "author" | "reader";
};

export async function signup(input: SignupInput): Promise<{ token: string }> {
  const hashed = await hashPassword(input.password);
  try {
    const created = await prisma.user.create({
      data: {
        name: input.name,
        email: input.email.toLowerCase(),
        password: hashed,
        role: input.role
      }
    });
    return { token: signToken({ sub: created.id, role: created.role }) };
  } catch (error) {
    if (
      (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") ||
      (typeof error === "object" && error !== null && "code" in error && error.code === "P2002")
    ) {
      throw new AppError("Conflict", 409, ["Email already exists"]);
    }
    throw error;
  }
}

export async function login(input: { email: string; password: string }): Promise<{ token: string }> {
  const user = await prisma.user.findUnique({ where: { email: input.email.toLowerCase() } });
  if (!user) {
    throw new AppError("Unauthorized", 401, ["Invalid credentials"]);
  }

  const valid = await verifyPassword(user.password, input.password);
  if (!valid) {
    throw new AppError("Unauthorized", 401, ["Invalid credentials"]);
  }

  return { token: signToken({ sub: user.id, role: user.role }) };
}
