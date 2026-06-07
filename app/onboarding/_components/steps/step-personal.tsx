"use client";

import { FieldInput } from "@/components/fields/field-input";
import type { OnboardingValues } from "@/validations/onboarding-schema";
import { useFormContext } from "react-hook-form";

export function StepPersonal() {
  // useFormContext — no props needed, reads from FormProvider
  const { control } = useFormContext<OnboardingValues>();

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-semibold">Personal Information</h2>
        <p className="text-muted-foreground mt-1 text-sm">Tell us a little about yourself.</p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <FieldInput control={control} name="firstName" label="First Name" placeholder="John" />
        <FieldInput control={control} name="lastName" label="Last Name" placeholder="Doe" />
      </div>

      <FieldInput control={control} name="dateOfBirth" label="Date of Birth" type="date" />

      <FieldInput control={control} name="phone" label="Phone Number" placeholder="+1 (555) 000-0000" type="tel" />
    </div>
  );
}
