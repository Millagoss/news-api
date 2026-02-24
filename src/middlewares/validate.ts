import type { NextFunction, Request, Response } from "express";
import type { ZodError, ZodType } from "zod";
import { AppError } from "../shared/app-error.js";

type Target = "body" | "query" | "params";

function extractErrors(error: ZodError): string[] {
  return error.issues.map((issue) => `${issue.path.join(".") || "value"}: ${issue.message}`);
}

export function validate<T>(schema: ZodType<T>, target: Target = "body") {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const parsed = schema.safeParse(req[target]);
    if (!parsed.success) {
      throw new AppError("Validation failed", 400, extractErrors(parsed.error));
    }
    next();
  };
}
