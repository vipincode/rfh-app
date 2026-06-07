"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { FormProvider, type SubmitHandler, useForm } from "react-hook-form";

import { onboardingSchema, type OnboardingValues, stepFields } from "@/validations/onboarding-schema";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { StepIndicator } from "./step-indicator";
import { StepAccount } from "./steps/step-account";
import { StepPersonal } from "./steps/step-personal";
import { StepPreferences } from "./steps/step-preferences";
import { StepReview } from "./steps/step-review";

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
      agreeToTerms: undefined,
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

  const onSubmit: SubmitHandler<OnboardingValues> = async (_data) => {
    try {
      // Replace with your actual API call
      await new Promise((resolve) => setTimeout(resolve, 1500));
      //   router.push("/dashboard");
      console.log(_data);
    } catch {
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
