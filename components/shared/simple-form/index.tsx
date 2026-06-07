"use client";
import { FormInput } from "@/components/form-control/form-input";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";

const schema = z.object({
  firstName: z.string().min(2, "First name is required"),
  email: z.email("Enter a valid email"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

type FormValues = z.infer<typeof schema>;
export function SimpleForm() {
  const { handleSubmit, control } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { firstName: "", email: "", password: "" },
  });

  const onSubmit = (data: FormValues) => {
    console.log(data);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <FormInput control={control} name="firstName" label="First Name" />
      <FormInput control={control} name="email" label="Email" type="email" />
      <FormInput control={control} name="password" label="Password" type="password" />

      <button type="submit">Submit</button>
    </form>
  );
}
