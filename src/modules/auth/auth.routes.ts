import { Router } from "express";
import { validate } from "../../middlewares/validate.js";
import { loginHandler, signupHandler } from "./auth.controller.js";
import { loginSchema, signupSchema } from "./auth.schema.js";

export const authRouter = Router();

authRouter.post("/signup", validate(signupSchema), signupHandler);
authRouter.post("/login", validate(loginSchema), loginHandler);
