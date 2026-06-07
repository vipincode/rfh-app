"use client";
import { type OnboardingValues } from "@/validations/onboarding-schema";
import { useFormContext } from "react-hook-form";

// Read-only summary row
function ReviewRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between border-b py-2 last:border-0">
      <span className="text-muted-foreground text-sm">{label}</span>
      <span className="text-sm font-medium">{value}</span>
    </div>
  );
}

export function StepReview() {
  // getValues — read all values without subscribing
  const { getValues } = useFormContext<OnboardingValues>();
  const values = getValues();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold">Review Your Details</h2>
        <p className="text-muted-foreground mt-1 text-sm">Everything look correct? Submit when ready.</p>
      </div>

      <div className="bg-muted/30 space-y-0 rounded-lg border p-4">
        <p className="text-muted-foreground mb-2 text-xs font-semibold tracking-wide uppercase">Personal</p>
        <ReviewRow label="Name" value={`${values.firstName} ${values.lastName}`} />
        <ReviewRow label="Date of Birth" value={values.dateOfBirth} />
        <ReviewRow label="Phone" value={values.phone} />
      </div>

      <div className="bg-muted/30 space-y-0 rounded-lg border p-4">
        <p className="text-muted-foreground mb-2 text-xs font-semibold tracking-wide uppercase">Account</p>
        <ReviewRow label="Email" value={values.email} />
        <ReviewRow label="Username" value={values.username} />
        <ReviewRow label="Password" value="••••••••" />
      </div>

      <div className="bg-muted/30 space-y-0 rounded-lg border p-4">
        <p className="text-muted-foreground mb-2 text-xs font-semibold tracking-wide uppercase">Preferences</p>
        <ReviewRow label="Role" value={values.role} />
        <ReviewRow label="Notifications" value={values.notifications?.join(", ") ?? "None"} />
      </div>
    </div>
  );
}
