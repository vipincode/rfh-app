"use client";
import { FieldCheckbox } from "@/components/fields/field-checkbox";
import { FieldCheckboxGroup } from "@/components/fields/field-checkbox-group";
import { FieldSelect } from "@/components/fields/field-select";
import { type OnboardingValues } from "@/validations/onboarding-schema";
import { useFormContext } from "react-hook-form";

const roleOptions = [
  { label: "Developer", value: "developer" },
  { label: "Designer", value: "designer" },
  { label: "Manager", value: "manager" },
  { label: "Other", value: "other" },
];

const notificationOptions = [
  { label: "Email notifications", value: "email" },
  { label: "SMS notifications", value: "sms" },
  { label: "Push notifications", value: "push" },
  { label: "Weekly digest", value: "digest" },
];

export function StepPreferences() {
  const { control } = useFormContext<OnboardingValues>();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold">Preferences</h2>
        <p className="text-muted-foreground mt-1 text-sm">Customize your experience.</p>
      </div>

      <FieldSelect
        control={control}
        name="role"
        label="Your Role"
        options={roleOptions}
        description="This helps us personalize your dashboard."
      />

      <FieldCheckboxGroup
        control={control}
        name="notifications"
        label="Notification Channels"
        options={notificationOptions}
        description="Choose how you'd like to be notified."
      />

      <FieldCheckbox control={control} name="agreeToTerms" label="I agree to the Terms of Service and Privacy Policy" />
    </div>
  );
}
