Great topic. Let me cover every TypeScript utility type RHF exports and how each one enables better reusable components.

---Good — I have the full official type list. Let me build the complete guide.

---

## Every TypeScript type RHF exports — and how each one applies to reusable components

Source: **https://react-hook-form.com/ts** — the official TypeScript support page. Requires TypeScript ^4.3 or above.

---

### 1. `FieldValues`

The actual definition:

```ts
type FieldValues = Record<string, any>;
```

The floor constraint. Every generic you write extends this. It tells TypeScript _"T must be an object with string keys"_ — which is the minimum shape any form data has.

```ts
// Without it — T is unconstrained, Path<T> breaks
interface Props<T> {
  name: Path<T>; // ❌ T could be string, number, anything
}

// With it — T is guaranteed to be an object
interface Props<T extends FieldValues> {
  name: Path<T>; // ✅ safe — T is always an object
}
```

You never use `FieldValues` directly as a type — you use it only as a constraint in `extends`.

---

### 2. `FieldPath<T>` — also exported as `Path<T>`

This type is useful when you define a custom component's name prop, and it will type check against your field path.

```ts
type FieldPath<TFieldValues extends FieldValues> = Path<TFieldValues>;
```

Resolves to a union of every valid dot-notation string in your schema — including nested paths:

```ts
type LoginValues = {
  email: string
  address: {
    city: string
    zip: string
  }
}

// FieldPath<LoginValues> resolves to:
// "email" | "address" | "address.city" | "address.zip"

// Enforced at compile time — typo = error
<FieldInput name="adress.city" />   // ❌ TypeScript error
<FieldInput name="address.city" />  // ✅
```

`Path<T>` and `FieldPath<T>` are identical — RHF exports both names. Use whichever reads better.

---

### 3. `FieldPathByValue<TFieldValues, TValue>`

This type will return a union with all available paths that match the passed value type:

```ts
type FieldPathByValue<TFieldValues extends FieldValues, TValue> = {
  [Key in FieldPath<TFieldValues>]: FieldPathValue<TFieldValues, Key> extends TValue ? Key : never;
}[FieldPath<TFieldValues>];
```

This is the most underused type in RHF. Instead of accepting any field name, you constrain `name` to only fields whose **value type** matches what your component handles:

```ts
type FormValues = {
  email:        string
  age:          number
  agreeToTerms: boolean
  tags:         string[]
}

// Only accepts name of fields whose value is boolean
interface CheckboxProps<T extends FieldValues> {
  name: FieldPathByValue<T, boolean>
//      ↑ resolves to "agreeToTerms" only
}

// Only accepts name of fields whose value is string[]
interface MultiSelectProps<T extends FieldValues> {
  name: FieldPathByValue<T, string[]>
//      ↑ resolves to "tags" only
}

// These now give compile-time errors:
<FormCheckbox name="email" />   // ❌ email is string, not boolean
<FormCheckbox name="agreeToTerms" /> // ✅
```

This is the correct type for `<FormCheckbox>`, `<FormMultiSelect>`, and `<FormRadioGroup>` — components that only make sense with a specific value type.

---

### 4. `Control<T>`

Used to pass the form's control object into child components — for example when using `useWatch`:

```ts
// Typed to your specific schema
interface Props<T extends FieldValues> {
  control: Control<T>;
}
```

This is what you pass into every reusable field component. It carries the generic `T` through so `Path<T>` can resolve against the right schema. Without the generic, `control` would be `Control<FieldValues>` — untyped.

---

### 5. `UseFormReturn<T>`

The full type of what `useForm()` returns. Useful when you want to pass the entire form object into a child component rather than just `control`:

```ts
import { type UseFormReturn } from "react-hook-form"

// Pass the whole form down — useful for form section components
interface BillingFormSectionProps<T extends FieldValues> {
  form: UseFormReturn<T>
}

export function BillingSection<T extends FieldValues>({
  form
}: BillingFormSectionProps<T>) {
  const { control, formState, setValue } = form
  // full access to everything
}

// Usage
<BillingSection form={form} />
```

Use `control` when the child only needs to render fields. Use `UseFormReturn<T>` when the child also needs `setValue`, `watch`, `reset`, `formState`, etc.

---

### 6. `SubmitHandler<T>`

The correct type for your `onSubmit` function:

```ts
import { type SubmitHandler } from "react-hook-form"

// Without SubmitHandler — data is untyped
async function onSubmit(data: any) { ... }

// With SubmitHandler — data is fully typed as T
const onSubmit: SubmitHandler<FormValues> = async (data) => {
  // data.email is string ✅
  // data.age is number ✅
  await api.submit(data)
}

form.handleSubmit(onSubmit)
```

`handleSubmit` only calls `onSubmit` after Zod validation passes — so `data` is guaranteed to match the schema at runtime too.

---

### 7. `ControllerRenderProps<T, TName>`

The exact type of the `field` object inside `render={({ field }) => ...}`. Useful when you're building the base `<MultiSelect>` primitive and need to type the props it receives:

```ts
import { type ControllerRenderProps, type FieldPath, type FieldValues } from "react-hook-form"

// field object shape for a specific field
// ControllerRenderProps<FormValues, "email"> resolves to:
// {
//   name: "email"
//   value: string
//   onChange: (value: string) => void
//   onBlur: () => void
//   ref: React.Ref<any>
// }

// Use it when building a component that accepts field directly
interface BaseInputProps
  T extends FieldValues,
  TName extends FieldPath<T>
> {
  field: ControllerRenderProps<T, TName>
}
```

You rarely need this directly — it's most useful when building headless primitives that receive `field` as a prop.

---

### 8. `FieldError` and `FieldErrors<T>`

```ts
// Single field error shape
type FieldError = {
  type: string;
  message?: string;
};

// Full form errors map — mirrors your schema shape
type FieldErrors<T extends FieldValues> = Partial<FieldErrorsImpl<T>>;
```

Used when you want to pass errors down manually (Controller pattern) instead of using `<FormMessage />`:

```ts
import { type FieldErrors } from "react-hook-form"

// Useful for a summary component that lists all errors
interface FormErrorSummaryProps<T extends FieldValues> {
  errors: FieldErrors<T>
}

export function FormErrorSummary<T extends FieldValues>({
  errors
}: FormErrorSummaryProps<T>) {
  const messages = Object.values(errors)
    .map((e) => e?.message)
    .filter(Boolean)

  if (!messages.length) return null

  return (
    <ul className="text-destructive text-sm space-y-1">
      {messages.map((msg, i) => <li key={i}>{msg}</li>)}
    </ul>
  )
}

// Usage
<FormErrorSummary errors={form.formState.errors} />
```

---

### 9. `RegisterOptions<T, TName>`

The type for validation rules passed to `register()` or `<Controller rules={}>`:

```ts
import { type RegisterOptions } from "react-hook-form"

// Accept optional rules in your reusable component
interface FieldInputProps<T extends FieldValues> {
  control:  Control<T>
  name:     FieldPath<T>
  rules?:   RegisterOptions<T, FieldPath<T>>
}

// Usage — add extra validation on top of Zod
<FieldInput
  control={form.control}
  name="email"
  rules={{ required: "Email is required" }}
/>
```

Note: when you use `zodResolver`, Zod handles all validation — `rules` here would be additive. Useful for async field-level validation like checking username availability.

---

## Complete reusable component with all types applied correctly

Putting everything together — this is what a production-grade reusable field looks like fully typed:

```ts
// types/form.ts — shared types across all reusable fields
import {
  type Control,
  type FieldPath,
  type FieldPathByValue,
  type FieldValues,
  type RegisterOptions,
} from "react-hook-form";

// Base interface every field component extends
export interface BaseFieldProps<T extends FieldValues> {
  control: Control<T>;
  name: FieldPath<T>;
  label?: string;
  description?: string;
  rules?: RegisterOptions<T, FieldPath<T>>;
}

// Checkbox/Switch — name must point to a boolean field
export interface BooleanFieldProps<T extends FieldValues> extends Omit<BaseFieldProps<T>, "name"> {
  name: FieldPathByValue<T, boolean>;
}

// MultiSelect/CheckboxGroup — name must point to a string[] field
export interface ArrayFieldProps<T extends FieldValues> extends Omit<BaseFieldProps<T>, "name"> {
  name: FieldPathByValue<T, string[]>;
}
```

```tsx
// components/ui/field-checkbox.tsx — uses BooleanFieldProps
import { type FieldValues } from "react-hook-form";
import { type BooleanFieldProps } from "@/types/form";
import { FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Checkbox } from "@/components/ui/checkbox";

export function FieldCheckbox<T extends FieldValues>({ control, name, label, description }: BooleanFieldProps<T>) {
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

## Full type reference table

| Type                          | Source                                | Use in reusable components                                              |
| ----------------------------- | ------------------------------------- | ----------------------------------------------------------------------- |
| `FieldValues`                 | `Record<string, any>`                 | Constraint only — `T extends FieldValues`                               |
| `FieldPath<T>`                | Union of all dot-paths in T           | `name` prop on any field component                                      |
| `FieldPathByValue<T, V>`      | Subset of paths matching value type V | `name` on typed components (Checkbox → boolean, MultiSelect → string[]) |
| `Control<T>`                  | Form brain, typed to T                | `control` prop on every field component                                 |
| `UseFormReturn<T>`            | Full `useForm()` return               | Pass whole form to section components                                   |
| `SubmitHandler<T>`            | Typed `onSubmit` function             | Always use instead of `(data: any) =>`                                  |
| `ControllerRenderProps<T, N>` | Shape of `field` in render            | Typing headless primitives that accept `field`                          |
| `FieldError`                  | Single error shape                    | Manual error rendering                                                  |
| `FieldErrors<T>`              | Full errors map, mirrors schema       | Error summary components                                                |
| `RegisterOptions<T, N>`       | Validation rules                      | Optional `rules` prop on field components                               |
