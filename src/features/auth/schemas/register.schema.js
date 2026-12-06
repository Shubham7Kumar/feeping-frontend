
import { z } from "zod";

// Keep these rules aligned with the Express registration schema.
export const registerSchema = z.object({
  organizationName: z
    .string()
    .trim()
    .min(2, "Organization name must be at least 2 characters.")
    .max(150, "Organization name cannot exceed 150 characters."),

  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters.")
    .max(150, "Name cannot exceed 150 characters."),

  email: z
    .string()
    .trim()
    .email("Enter a valid email address.")
    .max(255, "Email cannot exceed 255 characters."),

  password: z
    .string()
    .min(12, "Password must contain at least 12 characters.")
    .max(72, "Password cannot exceed 72 characters."),
});

export const registerDefaults = {
  organizationName: "",
  name: "",
  email: "",
  password: "",
};
