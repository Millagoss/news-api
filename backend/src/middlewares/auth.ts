import type { NextFunction, Request, Response } from "express";
import type { UserRole } from "@prisma/client";
import { AppError } from "../shared/app-error.js";
import { verifyToken } from "../shared/jwt.js";

function parseBearerToken(header: string | undefined): string | null {
  if (!header) return null;
  const [scheme, token] = header.split(" ");
  if (scheme !== "Bearer" || !token) return null;
  return token;
}

export function attachAuth(req: Request, _res: Response, next: NextFunction): void {
  const token = parseBearerToken(req.headers.authorization);
  if (!token) {
    next();
    return;
  }

  try {
    const payload = verifyToken(token);
    req.auth = { userId: payload.sub, role: payload.role };
  } catch {
    req.auth = undefined;
  }
  next();
}

export function requireAuth(req: Request, _res: Response, next: NextFunction): void {
  if (!req.auth) {
    throw new AppError("Unauthorized", 401, ["Authentication required"]);
  }
  next();
}

export function requireRole(role: UserRole) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.auth) {
      throw new AppError("Unauthorized", 401, ["Authentication required"]);
    }
    if (req.auth.role !== role) {
      throw new AppError("Forbidden", 403, ["Forbidden"]);
    }
    next();
  };
}
