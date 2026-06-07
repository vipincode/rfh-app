```tsx
"use client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { FormInput } from "@/components/ui/form-input";
import { FormCheckbox } from "@/components/ui/form-checkbox";
import { FormSelect } from "@/components/ui/form-select";

const schema = z.object({
  email: z.string().email("Enter a valid email"),
  role: z.string().min(1, "Please select a role"),
  agreeToTerms: z.boolean().refine((val) => val === true, {
    message: "You must agree to the terms",
  }),
});

type FormValues = z.infer<typeof schema>;

const roleOptions = [
  { label: "Admin", value: "admin" },
  { label: "Editor", value: "editor" },
  { label: "Viewer", value: "viewer" },
];

export function SignupForm() {
  const { control, handleSubmit } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      email: "",
      role: "",
      agreeToTerms: false,
    },
  });

  return (
    <form onSubmit={handleSubmit(console.log)} className="space-y-4">
      <FormInput control={control} name="email" label="Email" type="email" placeholder="you@example.com" />
      <FormSelect control={control} name="role" label="Role" options={roleOptions} />
      <FormCheckbox control={control} name="agreeToTerms" label="I agree to the terms and conditions" />
      <button type="submit">Sign up</button>
    </form>
  );
}
```
