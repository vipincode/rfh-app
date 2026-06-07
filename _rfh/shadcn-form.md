Same shell as before, just swapping `<Controller>` for `<FormField>` and adding the shadcn form primitives inside. Remember — `<Form {...form}>` wrapper is required in the parent.

---

## Reusable Input

```tsx
// components/ui/field-input.tsx
import { type Control, type FieldValues, type Path } from "react-hook-form";
import { FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";

interface FieldInputProps<T extends FieldValues> {
  control: Control<T>;
  name: Path<T>;
  label?: string;
  placeholder?: string;
  description?: string;
  type?: string;
}

export function FieldInput<T extends FieldValues>({
  control,
  name,
  label,
  placeholder,
  description,
  type = "text",
}: FieldInputProps<T>) {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem>
          {label && <FormLabel>{label}</FormLabel>}
          <FormControl>
            <Input {...field} type={type} placeholder={placeholder} />
          </FormControl>
          {description && <FormDescription>{description}</FormDescription>}
          <FormMessage />
        </FormItem>
      )}
    />
  );
}
```

No `fieldState` needed — `<FormMessage />` reads the error from context automatically.

---

## Reusable Checkbox

```tsx
// components/ui/field-checkbox.tsx
import { type Control, type FieldValues, type Path } from "react-hook-form";
import { FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Checkbox } from "@/components/ui/checkbox";

interface FieldCheckboxProps<T extends FieldValues> {
  control: Control<T>;
  name: Path<T>;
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
            {label && <FormLabel>{label}</FormLabel>}
          </div>
          {description && <FormDescription>{description}</FormDescription>}
          <FormMessage />
        </FormItem>
      )}
    />
  );
}
```

---

## Reusable Select

```tsx
// components/ui/field-select.tsx
import { type Control, type FieldValues, type Path } from "react-hook-form";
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
  placeholder?: string;
  description?: string;
  options: SelectOption[];
}

export function FieldSelect<T extends FieldValues>({
  control,
  name,
  label,
  placeholder = "Select an option",
  description,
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

Notice `<FormControl>` wraps only `<SelectTrigger>`, not the whole `<Select>` — because `<FormControl>` injects `aria-*` attributes and the `ref`, and those need to land on the actual focusable DOM element, which is the trigger button, not the `<Select>` wrapper.

---

## Usage

```tsx
"use client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form } from "@/components/ui/form";
import { FieldInput } from "@/components/ui/field-input";
import { FieldCheckbox } from "@/components/ui/field-checkbox";
import { FieldSelect } from "@/components/ui/field-select";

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
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      email: "",
      role: "",
      agreeToTerms: false,
    },
  });

  return (
    <Form {...form}>
      {" "}
      {/* required — provides context for FormMessage */}
      <form onSubmit={form.handleSubmit(console.log)} className="space-y-4">
        <FieldInput
          control={form.control}
          name="email"
          label="Email"
          type="email"
          placeholder="you@example.com"
          description="We'll never share your email."
        />
        <FieldSelect
          control={form.control}
          name="role"
          label="Role"
          options={roleOptions}
          description="This controls what you can access."
        />
        <FieldCheckbox control={form.control} name="agreeToTerms" label="I agree to the terms and conditions" />

        <button type="submit">Sign up</button>
      </form>
    </Form>
  );
}
```

---

## Diff from the Controller versions

|                           | Controller version          | FormField version                         |
| ------------------------- | --------------------------- | ----------------------------------------- |
| Error display             | `fieldState.error` manually | `<FormMessage />` via context             |
| Label linked to input     | `htmlFor={name}` manually   | `<FormLabel>` via `useId()` automatically |
| `aria-describedby`        | Manual                      | `<FormControl>` injects automatically     |
| `aria-invalid`            | Manual                      | `<FormControl>` injects automatically     |
| Requires `<Form>` wrapper | No                          | Yes                                       |
| `fieldState` in render    | Needed for errors           | Not needed — context handles it           |

The `<FormControl>` wrapper is doing more than it looks — it's the piece that injects `aria-invalid`, `aria-describedby`, and the `id` that connects `<FormLabel>` to the input. That's all handled through context set up by `<FormItem>` and read by `<FormControl>`, which is why none of it needs to be wired manually.
