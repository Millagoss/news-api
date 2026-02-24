import type { NextFunction, Request, Response } from "express";
import { fail } from "../shared/api-response.js";
import { AppError } from "../shared/app-error.js";

export function notFoundHandler(_req: Request, res: Response): void {
  res.status(404).json(fail("Not Found", ["Route does not exist"]));
}

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction): void {
  if (err instanceof AppError) {
    res.status(err.statusCode).json(fail(err.message, err.details ?? [err.message]));
    return;
  }

  res.status(500).json(fail("Internal Server Error", ["Something went wrong"]));
}
