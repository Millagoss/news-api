import { z } from "zod";

const strongPasswordRegex =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).{8,}$/;
const nameRegex = /^[A-Za-z ]+$/;

export const signupSchema = z.object({
  name: z.string().min(1).max(120).regex(nameRegex, "Name must only contain alphabets and spaces"),
  email: z.string().email(),
  password: z
    .string()
    .regex(
      strongPasswordRegex,
      "Password must be at least 8 chars with upper, lower, number and special char"
    ),
  role: z.enum(["author", "reader"])
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1)
});
