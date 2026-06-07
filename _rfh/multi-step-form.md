Perfect. Let me build this properly — full file structure, every piece explained.

---

## Architecture first

```
app/onboarding/
├── page.tsx                    ← renders the wizard shell
├── _components/
│   ├── onboarding-form.tsx     ← useForm + FormProvider lives here
│   ├── step-indicator.tsx      ← progress bar
│   ├── steps/
│   │   ├── step-personal.tsx   ← Step 1
│   │   ├── step-account.tsx    ← Step 2
│   │   ├── step-preferences.tsx← Step 3
│   │   └── step-review.tsx     ← Step 4
│   └── fields/
│       ├── field-input.tsx
│       ├── field-select.tsx
│       ├── field-checkbox.tsx
│       └── field-checkbox-group.tsx
lib/
└── schemas/
    └── onboarding-schema.ts    ← single Zod schema for all steps
```

**The key idea:** `useForm` + `FormProvider` live in `onboarding-form.tsx`. Every step component calls `useFormContext()` — no props drilling `control` anywhere. Step navigation validates only the current step's fields via `trigger()` before advancing.

---

## 1 — Schema (single source of truth)

```ts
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
      required_error: "Please select a role",
    }),
    notifications: z.array(z.string()).min(1, "Select at least one notification type"),
    agreeToTerms: z.literal(true, {
      errorMap: () => ({ message: "You must agree to the terms" }),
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
```

---

## 2 — Reusable field components

```tsx
// app/onboarding/_components/fields/field-input.tsx
import { type ComponentProps } from "react";
import { type FieldValues, type Path, type Control } from "react-hook-form";
import { FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type InputOwnProps = Omit<ComponentProps<typeof Input>, "name" | "id">;

interface FieldInputProps<T extends FieldValues> extends InputOwnProps {
  control: Control<T>;
  name: Path<T>;
  label?: string;
  description?: string;
}

export function FieldInput<T extends FieldValues>({
  control,
  name,
  label,
  description,
  className,
  ...inputProps
}: FieldInputProps<T>) {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem>
          {label && <FormLabel>{label}</FormLabel>}
          <FormControl>
            <Input {...inputProps} {...field} id={name} className={cn(className)} />
          </FormControl>
          {description && <FormDescription>{description}</FormDescription>}
          <FormMessage />
        </FormItem>
      )}
    />
  );
}
```

```tsx
// app/onboarding/_components/fields/field-select.tsx
import { type FieldValues, type Path, type Control } from "react-hook-form";
import { FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface SelectOption {
  label: string;
  value: string;
}

interface FieldSelectProps<T extends FieldValues> {
  control: Control<T>;
  name: Path<T>;
  label?: string;
  description?: string;
  placeholder?: string;
  options: SelectOption[];
}

export function FieldSelect<T extends FieldValues>({
  control,
  name,
  label,
  description,
  placeholder = "Select…",
  options,
}: FieldSelectProps<T>) {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem>
          {label && <FormLabel>{label}</FormLabel>}
          <Select onValueChange={field.onChange} defaultValue={field.value}>
            <FormControl>
              <SelectTrigger ref={field.ref}>
                <SelectValue placeholder={placeholder} />
              </SelectTrigger>
            </FormControl>
            <SelectContent>
              {options.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {description && <FormDescription>{description}</FormDescription>}
          <FormMessage />
        </FormItem>
      )}
    />
  );
}
```

```tsx
// app/onboarding/_components/fields/field-checkbox.tsx
import { type FieldPathByValue, type FieldValues, type Control } from "react-hook-form";
import { FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Checkbox } from "@/components/ui/checkbox";

interface FieldCheckboxProps<T extends FieldValues> {
  control: Control<T>;
  name: FieldPathByValue<T, boolean>; // only boolean fields
  label?: string;
  description?: string;
}

export function FieldCheckbox<T extends FieldValues>({ control, name, label, description }: FieldCheckboxProps<T>) {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <div className="flex items-center gap-3">
            <FormControl>
              <Checkbox checked={field.value} onCheckedChange={field.onChange} ref={field.ref} />
            </FormControl>
            {label && <FormLabel className="cursor-pointer font-normal">{label}</FormLabel>}
          </div>
          {description && <FormDescription>{description}</FormDescription>}
          <FormMessage />
        </FormItem>
      )}
    />
  );
}
```

```tsx
// app/onboarding/_components/fields/field-checkbox-group.tsx
import { type FieldValues, type Path, type Control } from "react-hook-form";
import { FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";

interface CheckboxOption {
  label: string;
  value: string;
}

interface FieldCheckboxGroupProps<T extends FieldValues> {
  control: Control<T>;
  name: Path<T>;
  label?: string;
  description?: string;
  options: CheckboxOption[];
}

export function FieldCheckboxGroup<T extends FieldValues>({
  control,
  name,
  label,
  description,
  options,
}: FieldCheckboxGroupProps<T>) {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => {
        const selected: string[] = field.value ?? [];

        function handleToggle(val: string) {
          const updated = selected.includes(val) ? selected.filter((v) => v !== val) : [...selected, val];
          field.onChange(updated);
        }

        return (
          <FormItem>
            {label && <FormLabel>{label}</FormLabel>}
            <div className="mt-1 space-y-2">
              {options.map((opt) => (
                <div key={opt.value} className="flex items-center gap-2">
                  <FormControl>
                    <Checkbox
                      id={`${String(name)}-${opt.value}`}
                      checked={selected.includes(opt.value)}
                      onCheckedChange={() => handleToggle(opt.value)}
                    />
                  </FormControl>
                  <Label htmlFor={`${String(name)}-${opt.value}`} className="cursor-pointer font-normal">
                    {opt.label}
                  </Label>
                </div>
              ))}
            </div>
            {description && <FormDescription>{description}</FormDescription>}
            <FormMessage />
          </FormItem>
        );
      }}
    />
  );
}
```

---

## 3 — Step indicator

```tsx
// app/onboarding/_components/step-indicator.tsx
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface Step {
  label: string;
  description: string;
}

const STEPS: Step[] = [
  { label: "Personal", description: "Your basic info" },
  { label: "Account", description: "Login credentials" },
  { label: "Preferences", description: "Customize setup" },
  { label: "Review", description: "Confirm & submit" },
];

interface StepIndicatorProps {
  currentStep: number;
}

export function StepIndicator({ currentStep }: StepIndicatorProps) {
  return (
    <nav aria-label="Progress" className="mb-8">
      <ol className="flex items-center gap-0">
        {STEPS.map((step, index) => {
          const stepNumber = index + 1;
          const isCompleted = stepNumber < currentStep;
          const isCurrent = stepNumber === currentStep;

          return (
            <li key={step.label} className="flex flex-1 items-center last:flex-none">
              {/* Circle */}
              <div className="flex flex-col items-center">
                <div
                  className={cn(
                    "flex h-9 w-9 items-center justify-center rounded-full border-2",
                    "text-sm font-semibold transition-all duration-200",
                    isCompleted && "bg-primary border-primary text-primary-foreground",
                    isCurrent && "border-primary text-primary bg-background",
                    !isCompleted && !isCurrent && "border-muted-foreground/30 text-muted-foreground",
                  )}
                >
                  {isCompleted ? <Check className="h-4 w-4" /> : <span>{stepNumber}</span>}
                </div>
                {/* Label — hidden on small screens */}
                <div className="mt-1 hidden text-center sm:block">
                  <p className={cn("text-xs font-medium", isCurrent ? "text-primary" : "text-muted-foreground")}>
                    {step.label}
                  </p>
                </div>
              </div>

              {/* Connector line */}
              {index < STEPS.length - 1 && (
                <div
                  className={cn(
                    "mx-2 mb-5 h-0.5 flex-1 transition-all duration-300",
                    isCompleted ? "bg-primary" : "bg-muted-foreground/20",
                  )}
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
```

---

## 4 — The four step components

```tsx
// app/onboarding/_components/steps/step-personal.tsx
"use client";
import { useFormContext } from "react-hook-form";
import { type OnboardingValues } from "@/lib/schemas/onboarding-schema";
import { FieldInput } from "../fields/field-input";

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
```

```tsx
// app/onboarding/_components/steps/step-account.tsx
"use client";
import { useFormContext } from "react-hook-form";
import { type OnboardingValues } from "@/lib/schemas/onboarding-schema";
import { FieldInput } from "../fields/field-input";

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
```

```tsx
// app/onboarding/_components/steps/step-preferences.tsx
"use client";
import { useFormContext } from "react-hook-form";
import { type OnboardingValues } from "@/lib/schemas/onboarding-schema";
import { FieldSelect } from "../fields/field-select";
import { FieldCheckboxGroup } from "../fields/field-checkbox-group";
import { FieldCheckbox } from "../fields/field-checkbox";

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
```

```tsx
// app/onboarding/_components/steps/step-review.tsx
"use client";
import { useFormContext } from "react-hook-form";
import { type OnboardingValues } from "@/lib/schemas/onboarding-schema";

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
```

---

## 5 — The form shell — where FormProvider lives

```tsx
// app/onboarding/_components/onboarding-form.tsx
"use client";
import { useState } from "react";
import { useForm, FormProvider, type SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";

import { onboardingSchema, type OnboardingValues, stepFields } from "@/lib/schemas/onboarding-schema";

import { StepIndicator } from "./step-indicator";
import { StepPersonal } from "./steps/step-personal";
import { StepAccount } from "./steps/step-account";
import { StepPreferences } from "./steps/step-preferences";
import { StepReview } from "./steps/step-review";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const TOTAL_STEPS = 4;

const STEP_COMPONENTS = {
  1: StepPersonal,
  2: StepAccount,
  3: StepPreferences,
  4: StepReview,
} as const;

export function OnboardingForm() {
  const [currentStep, setCurrentStep] = useState(1);
  const router = useRouter();

  // ── useForm lives HERE — single instance for all steps ──
  const methods = useForm<OnboardingValues>({
    resolver: zodResolver(onboardingSchema),
    mode: "onTouched", // validate on blur, then re-validate on change
    defaultValues: {
      firstName: "",
      lastName: "",
      dateOfBirth: "",
      phone: "",
      email: "",
      username: "",
      password: "",
      confirmPassword: "",
      role: undefined,
      notifications: [],
      agreeToTerms: false,
    },
  });

  const {
    handleSubmit,
    trigger,
    formState: { isSubmitting },
  } = methods;

  // ── Advance only after validating current step's fields ──
  async function handleNext() {
    // trigger() validates only the fields we pass — not the whole form
    const fields = stepFields[currentStep as keyof typeof stepFields];
    const isValid = await trigger(fields as unknown as Array<keyof OnboardingValues>);

    if (isValid) setCurrentStep((s) => s + 1);
  }

  function handleBack() {
    setCurrentStep((s) => s - 1);
  }

  const onSubmit: SubmitHandler<OnboardingValues> = async (data) => {
    try {
      // Replace with your actual API call
      await new Promise((resolve) => setTimeout(resolve, 1500));
      console.log("Submitted:", data);
      router.push("/dashboard");
    } catch (err) {
      methods.setError("root", { message: "Something went wrong. Try again." });
    }
  };

  const StepComponent = STEP_COMPONENTS[currentStep as keyof typeof STEP_COMPONENTS];

  return (
    // ── FormProvider spreads all methods into context ──
    // Every step uses useFormContext() — no prop drilling
    <FormProvider {...methods}>
      <div className="bg-background flex min-h-screen items-center justify-center p-6">
        <div className="w-full max-w-lg">
          <StepIndicator currentStep={currentStep} />

          {/* The active step — reads form context internally */}
          <div className="bg-card rounded-xl border p-8 shadow-sm">
            <form onSubmit={handleSubmit(onSubmit)}>
              {/* Render current step */}
              <StepComponent />

              {/* Root error (server errors) */}
              {methods.formState.errors.root && (
                <p className="text-destructive mt-4 text-sm">{methods.formState.errors.root.message}</p>
              )}

              {/* Navigation */}
              <div className={cn("mt-8 flex border-t pt-6", currentStep === 1 ? "justify-end" : "justify-between")}>
                {currentStep > 1 && (
                  <Button type="button" variant="outline" onClick={handleBack} disabled={isSubmitting}>
                    ← Back
                  </Button>
                )}

                {currentStep < TOTAL_STEPS ? (
                  <Button type="button" onClick={handleNext}>
                    Continue →
                  </Button>
                ) : (
                  <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? "Creating account…" : "Create Account"}
                  </Button>
                )}
              </div>
            </form>
          </div>

          {/* Step counter */}
          <p className="text-muted-foreground mt-4 text-center text-xs">
            Step {currentStep} of {TOTAL_STEPS}
          </p>
        </div>
      </div>
    </FormProvider>
  );
}
```

---

## 6 — Page

```tsx
// app/onboarding/page.tsx
import { OnboardingForm } from "./_components/onboarding-form";

export const metadata = { title: "Create your account" };

export default function OnboardingPage() {
  return <OnboardingForm />;
}
```

---

## How the data flow works

```
OnboardingForm
├── useForm() creates the store once
├── FormProvider spreads methods into React context
│
├── StepPersonal   → useFormContext() → control → FieldInput
├── StepAccount    → useFormContext() → control → FieldInput
├── StepPreferences→ useFormContext() → control → FieldSelect, FieldCheckboxGroup
└── StepReview     → useFormContext() → getValues() → read-only display
```

```
User clicks "Continue" on Step 1
        ↓
handleNext() calls trigger(["firstName","lastName","dateOfBirth","phone"])
        ↓
RHF runs Zod on those 4 fields only
        ↓
If any fail → errors appear inline in Step 1, user stays
If all pass → setCurrentStep(2) → StepAccount renders
        ↓
Step 2 fields — same form store, values already preserved
        ↓
...repeat for Step 3...
        ↓
Step 4 (Review) → getValues() reads the entire store → display only
        ↓
User clicks "Create Account" → handleSubmit runs full Zod validation
on the complete schema → if passes, calls onSubmit with typed data
```

---

## Key things to note

**Why `trigger()` per step instead of submitting** — the form has one schema for all 4 steps. `trigger(fields)` validates only the subset you pass, so Step 1 errors don't block you even if Step 3 is empty yet. Full validation only runs on final submit.

**Why `getValues()` in StepReview instead of `watch()`** — the review step is read-only. `getValues()` reads the store once without subscribing, so it never causes re-renders. `watch()` would re-render the review panel on every unrelated field change.

**Why `mode: "onTouched"`** — shows errors only after the user has blurred a field, then revalidates on every change after that. Best UX for multi-step forms — no red errors on a fresh step.

**`FormProvider` is just React context** — `<FormProvider {...methods}>` is equivalent to `<RHFContext.Provider value={methods}>`. `useFormContext()` is just `useContext(RHFContext)`. No magic — just avoids prop drilling `control` through every step.
