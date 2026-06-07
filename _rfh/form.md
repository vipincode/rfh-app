Yes, absolutely. This is the right way to build forms at scale — wrap `<Controller>` + shadcn into a reusable field component so you never repeat the boilerplate.

---

## The pattern

The key is accepting `control` and `name` as props, then typing `name` against your schema so it's fully type-safe.

```tsx
// components/ui/form-input.tsx
import { Control, FieldValues, Path } from "react-hook-form";
import { Controller } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface FormInputProps<T extends FieldValues> {
  control: Control<T>;
  name: Path<T>; // keyof your schema — type-safe field name
  label?: string;
  placeholder?: string;
  type?: string;
}

export function FormInput<T extends FieldValues>({
  control,
  name,
  label,
  placeholder,
  type = "text",
}: FormInputProps<T>) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <div className="space-y-1">
          {label && <Label htmlFor={name}>{label}</Label>}
          <Input
            {...field}
            id={name}
            type={type}
            placeholder={placeholder}
            className={fieldState.error ? "border-destructive" : ""}
          />
          {fieldState.error && <p className="text-destructive text-sm">{fieldState.error.message}</p>}
        </div>
      )}
    />
  );
}
```

---

## Using it

```tsx
"use client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { FormInput } from "@/components/ui/form-input";

const schema = z.object({
  firstName: z.string().min(2, "First name is required"),
  email: z.string().email("Enter a valid email"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

type FormValues = z.infer<typeof schema>;

export function InsuranceForm() {
  const { handleSubmit, control } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { firstName: "", email: "", password: "" },
  });

  return (
    <form onSubmit={handleSubmit(console.log)} className="space-y-4">
      <FormInput control={control} name="firstName" label="First Name" />
      <FormInput control={control} name="email" label="Email" type="email" />
      <FormInput control={control} name="password" label="Password" type="password" />

      <button type="submit">Submit</button>
    </form>
  );
}
```

---

## Why `Path<T>` is the important part

```tsx
name: Path<T>;
```

`Path<T>` is a RHF utility type that resolves to the valid keys of your schema type. So if you typo the name:

```tsx
<FormInput control={control} name="firstNaem" />
//                                  ^^^^^^^^ TypeScript error — not a key of FormValues
```

You get a compile-time error instead of a silent runtime bug. This is the main reason to use the generic `<T extends FieldValues>` pattern rather than just typing `name` as `string`.

---

## Extending this to other shadcn components

The same pattern works for any shadcn component — you just change what's inside `render`:

```tsx
// FormSelect, FormCheckbox, FormTextarea — same shell, different inner component
<Controller
  control={control}
  name={name}
  render={({ field, fieldState }) => (
    <Select onValueChange={field.onChange} defaultValue={field.value}>
      ...
    </Select>
  )}
/>
```

The `control` + `name` + `Path<T>` shell stays identical across all of them — only the inner shadcn component changes.
