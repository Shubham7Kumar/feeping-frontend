import { z } from "zod";

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .email("Enter a valid email address.")
    .max(255, "Email cannot exceed 255 characters."),

  password: z
    .string()
    .min(1, "Password is required.")
    .max(72, "Password cannot exceed 72 characters."),
});

export const loginDefaults = {
  email: "",
  password: "",
};