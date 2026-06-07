Yes. You extend from the existing HTML input props and merge them in. That way your component accepts **everything** a native `<input>` accepts, without listing each prop manually.

---

## The pattern — `ComponentProps` + `Omit`

```tsx
import { type ComponentProps } from "react";
import { Input } from "@/components/ui/input";

// ComponentProps<typeof Input> gives you every prop Input accepts:
// type, placeholder, disabled, className, maxLength, autoComplete, ...everything

// Omit removes the ones YOU control internally so they can't conflict:
// - name: you control it via Path<T>
// - id:   you set it from name

type InputOwnProps = Omit<ComponentProps<typeof Input>, "name" | "id">;
```

---

## Full updated component

```tsx
import { type ComponentProps } from "react";
import { type Control, Controller, type FieldValues, type Path } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

// Everything Input accepts, minus the props we own
type InputOwnProps = Omit<ComponentProps<typeof Input>, "name" | "id">;

interface FormInputProps<T extends FieldValues> extends InputOwnProps {
  control: Control<T>;
  name: Path<T>;
  label?: string;
}

export function FormInput<T extends FieldValues>({
  control,
  name,
  label,
  ...inputProps // the rest — type, placeholder, disabled, className, maxLength…
}: FormInputProps<T>) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <div className="space-y-1">
          {label && <Label htmlFor={name}>{label}</Label>}
          <Input
            {...inputProps} // native input props
            {...field} // value, onChange, onBlur, ref
            id={name}
            className={cn(inputProps.className, fieldState.error && "border-destructive")}
          />
          {fieldState.error && <p className="text-destructive text-sm">{fieldState.error.message}</p>}
        </div>
      )}
    />
  );
}
```

---

## Usage — now accepts all native input props

```tsx
// Before — only what you manually listed
<FormInput control={control} name="email" type="email" placeholder="you@example.com" />

// After — everything a native input accepts
<FormInput control={control} name="email"
  type="email"
  placeholder="you@example.com"
  autoComplete="email"
  maxLength={100}
  disabled={isLoading}
  className="w-full"
  onFocus={() => console.log("focused")}
/>
```

---

## Why `Omit` those specific props

| Omitted prop | Why                                                                                |
| ------------ | ---------------------------------------------------------------------------------- |
| `name`       | You own it — it's `Path<T>`, not a plain string                                    |
| `id`         | You set it from `name` internally to link `<Label>` — caller shouldn't override it |

If you don't `Omit` them, TypeScript sees two conflicting definitions for `name` — your `Path<T>` version and the native `string` version from `ComponentProps` — and errors.

---

## Spread order matters

```tsx
<Input
  {...inputProps} // 1st — caller's props (className, type, placeholder…)
  {...field} // 2nd — RHF's binding (value, onChange, onBlur, ref)
  id={name} // 3rd — always wins, never overridable
/>
```

`field` spreads after `inputProps` so RHF's `onChange`/`onBlur` always win — a caller's `onChange` in `inputProps` would be silently overridden. If you want to support both (calling the caller's `onChange` AND RHF's), compose them explicitly:

```tsx
<Input
  {...inputProps}
  {...field}
  id={name}
  onChange={(e) => {
    field.onChange(e); // RHF must always run
    inputProps.onChange?.(e); // caller's handler runs too if provided
  }}
/>
```

---

## Applying the same pattern to Checkbox and Select

The exact same idea works for every reusable component:

```tsx
// Checkbox
type CheckboxOwnProps = Omit<ComponentProps<typeof Checkbox>, "name" | "id" | "checked" | "onCheckedChange">;

// Select — omit the props you map manually
type SelectOwnProps = Omit<ComponentProps<typeof Select>, "name" | "value" | "onValueChange" | "defaultValue">;
```

The rule is always the same — `Omit` whatever props you control internally, spread the rest through.
