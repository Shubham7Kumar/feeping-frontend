import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

// Combines conditional classes and resolves conflicting Tailwind utilities.
// Example: cn("px-2", "px-4") => "px-4"
export function cn(...inputs) {
  return twMerge(clsx(inputs));
}