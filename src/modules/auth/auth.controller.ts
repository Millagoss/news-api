import type { Request, Response } from "express";
import { ok } from "../../shared/api-response.js";
import { login, signup } from "./auth.service.js";

export async function signupHandler(req: Request, res: Response): Promise<void> {
  const result = await signup(req.body);
  res.status(201).json(ok("User registered", result));
}

export async function loginHandler(req: Request, res: Response): Promise<void> {
  const result = await login(req.body);
  res.status(200).json(ok("Login successful", result));
}
