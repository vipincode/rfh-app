Great question. This is where the pattern splits depending on what you're building.

---

## The two scenarios

```
Single checkbox     → boolean   (agreed: true/false)
Single radio        → string    (plan: "pro")

Checkbox group      → string[]  (permissions: ["read", "write"])
Radio group         → string    (plan: "pro") — radio is always single, never array
```

Radio is **always single** by definition — you can only pick one. If you need multiple picks, that's a checkbox group, not radio. So the only real case here is **checkbox group → string[]**.

---

## How it works conceptually

Each individual `<Checkbox>` in the group doesn't own the whole value — the **group** does. Each checkbox just knows whether its own value is in the array or not:

```ts
// field.value for the group = ["read", "write"]

// "read" checkbox   → checked = field.value.includes("read")  → true
// "write" checkbox  → checked = field.value.includes("write") → true
// "delete" checkbox → checked = field.value.includes("delete") → false
```

When a checkbox toggles, you either add or remove its value from the array and call `field.onChange` with the full updated array.

---

## Way 1 — bare `<Controller>`

```tsx
// components/ui/form-checkbox-group.tsx
import { type Control, Controller, type FieldValues, type Path } from "react-hook-form";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";

interface CheckboxOption {
  label: string;
  value: string;
}

interface FormCheckboxGroupProps<T extends FieldValues> {
  control: Control<T>;
  name: Path<T>;
  label?: string;
  description?: string;
  options: CheckboxOption[];
}

export function FormCheckboxGroup<T extends FieldValues>({
  control,
  name,
  label,
  description,
  options,
}: FormCheckboxGroupProps<T>) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => {
        // field.value is string[] — the currently selected values
        const selected: string[] = field.value ?? [];

        function handleToggle(optionValue: string) {
          const updated = selected.includes(optionValue)
            ? selected.filter((v) => v !== optionValue) // remove
            : [...selected, optionValue]; // add
          field.onChange(updated);
        }

        return (
          <div className="space-y-2">
            {label && <Label className={fieldState.error ? "text-destructive" : ""}>{label}</Label>}
            {options.map((opt) => (
              <div key={opt.value} className="flex items-center gap-2">
                <Checkbox
                  id={`${name}-${opt.value}`}
                  checked={selected.includes(opt.value)}
                  onCheckedChange={() => handleToggle(opt.value)}
                />
                <Label htmlFor={`${name}-${opt.value}`} className="cursor-pointer font-normal">
                  {opt.label}
                </Label>
              </div>
            ))}
            {description && <p className="text-muted-foreground text-sm">{description}</p>}
            {fieldState.error && <p className="text-destructive text-sm">{fieldState.error.message}</p>}
          </div>
        );
      }}
    />
  );
}
```

---

## Way 2 — shadcn `<FormField>`

```tsx
// components/ui/field-checkbox-group.tsx
import { type Control, type FieldValues, type Path } from "react-hook-form";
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

        function handleToggle(optionValue: string) {
          const updated = selected.includes(optionValue)
            ? selected.filter((v) => v !== optionValue)
            : [...selected, optionValue];
          field.onChange(updated);
        }

        return (
          <FormItem>
            {label && <FormLabel>{label}</FormLabel>}
            {options.map((opt) => (
              <div key={opt.value} className="flex items-center gap-2">
                <FormControl>
                  <Checkbox
                    id={`${name}-${opt.value}`}
                    checked={selected.includes(opt.value)}
                    onCheckedChange={() => handleToggle(opt.value)}
                  />
                </FormControl>
                <Label htmlFor={`${name}-${opt.value}`} className="cursor-pointer font-normal">
                  {opt.label}
                </Label>
              </div>
            ))}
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

## Usage

```tsx
"use client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form } from "@/components/ui/form";
import { FormCheckboxGroup } from "@/components/ui/form-checkbox-group";
import { FieldCheckboxGroup } from "@/components/ui/field-checkbox-group";

const schema = z.object({
  // Way 1 field
  permissions: z.array(z.string()).min(1, "Select at least one permission"),

  // Way 2 field
  notifications: z.array(z.string()).min(1, "Select at least one notification type"),
});

type FormValues = z.infer<typeof schema>;

const permissionOptions = [
  { label: "Read", value: "read" },
  { label: "Write", value: "write" },
  { label: "Delete", value: "delete" },
];

const notificationOptions = [
  { label: "Email", value: "email" },
  { label: "SMS", value: "sms" },
  { label: "Push", value: "push" },
  { label: "In-app", value: "in_app" },
];

export function SettingsForm() {
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      permissions: [],
      notifications: [],
    },
  });

  function onSubmit(values: FormValues) {
    console.log(values);
    // { permissions: ["read", "write"], notifications: ["email", "push"] }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormCheckboxGroup
          control={form.control}
          name="permissions"
          label="Permissions"
          options={permissionOptions}
          description="Select all that apply."
        />

        <FieldCheckboxGroup
          control={form.control}
          name="notifications"
          label="Notification channels"
          options={notificationOptions}
          description="How would you like to be notified?"
        />

        <button type="submit">Save settings</button>
      </form>
    </Form>
  );
}
```

---

## The full type map — everything together

| Component       | `field.value` type | Zod type                   | How toggle works                                      |
| --------------- | ------------------ | -------------------------- | ----------------------------------------------------- |
| Single checkbox | `boolean`          | `z.boolean()`              | `checked` ↔ `onCheckedChange`                         |
| Checkbox group  | `string[]`         | `z.array(z.string())`      | add/remove from array, call `field.onChange(updated)` |
| Single radio    | `string`           | `z.string()` or `z.enum()` | `value` ↔ `onValueChange`                             |
| Select          | `string`           | `z.string()` or `z.enum()` | `defaultValue` ↔ `onValueChange`                      |
| Multiselect     | `string[]`         | `z.array(z.string())`      | replace full array each time                          |

The key insight across all array-based fields — checkbox group and multiselect — is that **`field.onChange` always receives the complete new array**, never a single toggled value. You compute the full updated array first, then pass it in one call.
