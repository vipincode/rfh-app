// lib/schemas/onboarding-schema.ts
import { z } from "zod";

export const onboardingSchema = z
  .object({
    // Step 1 — Personal
    firstName: z.string().min(2, "First name must be at least 2 characters"),
    lastName: z.string().min(2, "Last name must be at least 2 characters"),
    dateOfBirth: z.string().min(1, "Date of birth is required"),
    phone: z.string().regex(/^\+?[0-9\s\-()]{7,15}$/, "Enter a valid phone number"),

    // Step 2 — Account
    email: z.string().email("Enter a valid email address"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string(),
    username: z
      .string()
      .min(3, "Username must be at least 3 characters")
      .max(20, "Username must be at most 20 characters")
      .regex(/^[a-z0-9_]+$/, "Only lowercase letters, numbers, and underscores"),

    // Step 3 — Preferences
    role: z.enum(["developer", "designer", "manager", "other"], {
      message: "Please select a role",
    }),
    notifications: z.array(z.string()).min(1, "Select at least one notification type"),
    agreeToTerms: z.literal(true, {
      message: "You must agree to the terms",
    }),
  })
  // Cross-field: confirm password must match
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  });

export type OnboardingValues = z.infer<typeof onboardingSchema>;

// Which fields belong to each step — used by trigger()
export const stepFields = {
  1: ["firstName", "lastName", "dateOfBirth", "phone"],
  2: ["email", "username", "password", "confirmPassword"],
  3: ["role", "notifications", "agreeToTerms"],
} as const satisfies Record<number, Array<keyof OnboardingValues>>;
