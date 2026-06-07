"use client";
import { FieldInput } from "@/components/fields/field-input";
import { type OnboardingValues } from "@/validations/onboarding-schema";
import { useFormContext } from "react-hook-form";

export function StepAccount() {
  const { control } = useFormContext<OnboardingValues>();

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-semibold">Create Your Account</h2>
        <p className="text-muted-foreground mt-1 text-sm">Set up your login credentials.</p>
      </div>

      <FieldInput
        control={control}
        name="email"
        label="Email"
        type="email"
        placeholder="you@example.com"
        autoComplete="email"
      />

      <FieldInput
        control={control}
        name="username"
        label="Username"
        placeholder="john_doe"
        description="Only lowercase letters, numbers, and underscores."
      />

      <FieldInput
        control={control}
        name="password"
        label="Password"
        type="password"
        placeholder="••••••••"
        autoComplete="new-password"
      />

      <FieldInput
        control={control}
        name="confirmPassword"
        label="Confirm Password"
        type="password"
        placeholder="••••••••"
        autoComplete="new-password"
      />
    </div>
  );
}
