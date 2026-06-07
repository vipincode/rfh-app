Same pattern. Radio is interesting because it's a **group** — multiple `<RadioGroupItem>` elements share one `field.value` which is the selected string.

---

## The base — shadcn `<RadioGroup>` behavior

```
field.value  →  the currently selected item's value string
field.onChange → called with the new value string when user picks one
```

No custom primitive needed here — shadcn ships `RadioGroup` and `RadioGroupItem` directly.

---

## Way 1 — bare `<Controller>`

```tsx
// components/ui/form-radio-group.tsx
import { type Control, Controller, type FieldValues, type Path } from "react-hook-form";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

interface RadioOption {
  label: string;
  value: string;
}

interface FormRadioGroupProps<T extends FieldValues> {
  control: Control<T>;
  name: Path<T>;
  label?: string;
  description?: string;
  options: RadioOption[];
}

export function FormRadioGroup<T extends FieldValues>({
  control,
  name,
  label,
  description,
  options,
}: FormRadioGroupProps<T>) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <div className="space-y-2">
          {label && <Label className={fieldState.error ? "text-destructive" : ""}>{label}</Label>}
          <RadioGroup
            value={field.value} // string — which item is selected
            onValueChange={field.onChange} // string → field.onChange directly
            ref={field.ref} // ref on the group, not individual items
          >
            {options.map((opt) => (
              <div key={opt.value} className="flex items-center gap-2">
                <RadioGroupItem
                  value={opt.value}
                  id={`${name}-${opt.value}`} // unique id per item
                />
                <Label htmlFor={`${name}-${opt.value}`} className="cursor-pointer font-normal">
                  {opt.label}
                </Label>
              </div>
            ))}
          </RadioGroup>
          {description && <p className="text-muted-foreground text-sm">{description}</p>}
          {fieldState.error && <p className="text-destructive text-sm">{fieldState.error.message}</p>}
        </div>
      )}
    />
  );
}
```

---

## Way 2 — shadcn `<FormField>`

```tsx
// components/ui/field-radio-group.tsx
import { type Control, type FieldValues, type Path } from "react-hook-form";
import { FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

interface RadioOption {
  label: string;
  value: string;
}

interface FieldRadioGroupProps<T extends FieldValues> {
  control: Control<T>;
  name: Path<T>;
  label?: string;
  description?: string;
  options: RadioOption[];
}

export function FieldRadioGroup<T extends FieldValues>({
  control,
  name,
  label,
  description,
  options,
}: FieldRadioGroupProps<T>) {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem>
          {label && <FormLabel>{label}</FormLabel>}
          <FormControl>
            <RadioGroup value={field.value} onValueChange={field.onChange} ref={field.ref}>
              {options.map((opt) => (
                <div key={opt.value} className="flex items-center gap-2">
                  <RadioGroupItem value={opt.value} id={`${name}-${opt.value}`} />
                  <Label htmlFor={`${name}-${opt.value}`} className="cursor-pointer font-normal">
                    {opt.label}
                  </Label>
                </div>
              ))}
            </RadioGroup>
          </FormControl>
          {description && <FormDescription>{description}</FormDescription>}
          <FormMessage />
        </FormItem>
      )}
    />
  );
}
```

---

## Usage

```tsx
"use client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form } from "@/components/ui/form";
import { FormRadioGroup } from "@/components/ui/form-radio-group";
import { FieldRadioGroup } from "@/components/ui/field-radio-group";

const schema = z.object({
  plan: z.enum(["free", "pro", "enterprise"], {
    required_error: "Please select a plan",
  }),
  preferredContact: z.string().min(1, "Please select a contact method"),
});

type FormValues = z.infer<typeof schema>;

const planOptions = [
  { label: "Free — $0/month", value: "free" },
  { label: "Pro — $12/month", value: "pro" },
  { label: "Enterprise — $49/month", value: "enterprise" },
];

const contactOptions = [
  { label: "Email", value: "email" },
  { label: "Phone", value: "phone" },
  { label: "Slack", value: "slack" },
];

export function PricingForm() {
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      plan: "",
      preferredContact: "",
    },
  });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(console.log)} className="space-y-6">
        {/* Way 1 — bare Controller */}
        <FormRadioGroup
          control={form.control}
          name="plan"
          label="Choose a plan"
          options={planOptions}
          description="You can upgrade or downgrade at any time."
        />

        {/* Way 2 — FormField */}
        <FieldRadioGroup
          control={form.control}
          name="preferredContact"
          label="Preferred contact method"
          options={contactOptions}
        />

        <button type="submit">Continue</button>
      </form>
    </Form>
  );
}
```

---

## How radio compares to the other components

|                       | Checkbox                      | Select                           | MultiSelect                    | RadioGroup                 |
| --------------------- | ----------------------------- | -------------------------------- | ------------------------------ | -------------------------- |
| `field.value` type    | `boolean`                     | `string`                         | `string[]`                     | `string`                   |
| Spread `{...field}`   | ❌                            | ❌                               | ❌                             | ❌                         |
| Key prop to wire      | `checked` + `onCheckedChange` | `onValueChange` + `defaultValue` | `value` + `onChange`           | `value` + `onValueChange`  |
| `ref` placement       | On `<Checkbox>`               | On `<SelectTrigger>`             | Not needed — no focusable root | On `<RadioGroup>`          |
| Multiple DOM elements | No                            | No                               | Yes — badges                   | Yes — one per option       |
| Zod type              | `z.boolean()`                 | `z.string()` or `z.enum()`       | `z.array(z.string())`          | `z.string()` or `z.enum()` |

---

## Two things specific to radio

**1. Use `z.enum()` when options are fixed**

If you know the options at compile time, `z.enum()` is stricter than `z.string()`:

```ts
// z.string() — accepts any string
plan: z.string().min(1, "Select a plan");

// z.enum() — only accepts exactly these values
plan: z.enum(["free", "pro", "enterprise"], {
  required_error: "Please select a plan",
});
```

**2. Each `<RadioGroupItem>` needs a unique `id`**

Unlike `<Checkbox>` where there's one item, a radio group has many — so you can't just use `name` as the `id`. The pattern `${name}-${opt.value}` guarantees uniqueness even if you have two radio groups on the same page.
