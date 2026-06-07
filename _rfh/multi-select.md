Good one — multiselect is the most complex because shadcn doesn't ship one out of the box. You need to build it from primitives. Let me show both ways.

We'll build the multiselect UI first, then wrap it both ways.

---

## The base MultiSelect component

This is the UI primitive — built from shadcn `Popover` + `Command`. Both wrappers below use this same component.

```tsx
// components/ui/multi-select.tsx
"use client";
import { useState } from "react";
import { Check, ChevronsUpDown, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

export interface MultiSelectOption {
  label: string;
  value: string;
}

interface MultiSelectProps {
  options: MultiSelectOption[];
  value: string[]; // current selected values
  onChange: (value: string[]) => void; // called with full updated array
  placeholder?: string;
  className?: string;
}

export function MultiSelect({
  options,
  value = [],
  onChange,
  placeholder = "Select options",
  className,
}: MultiSelectProps) {
  const [open, setOpen] = useState(false);

  function toggleOption(optionValue: string) {
    const updated = value.includes(optionValue)
      ? value.filter((v) => v !== optionValue) // deselect
      : [...value, optionValue]; // select
    onChange(updated);
  }

  function removeOption(optionValue: string, e: React.MouseEvent) {
    e.stopPropagation(); // don't open the popover when clicking X
    onChange(value.filter((v) => v !== optionValue));
  }

  const selectedLabels = options.filter((opt) => value.includes(opt.value));

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className={cn("h-auto min-h-10 w-full justify-between", className)}
        >
          <div className="flex flex-wrap gap-1">
            {selectedLabels.length > 0 ? (
              selectedLabels.map((opt) => (
                <Badge key={opt.value} variant="secondary" className="gap-1">
                  {opt.label}
                  <X className="h-3 w-3 cursor-pointer" onClick={(e) => removeOption(opt.value, e)} />
                </Badge>
              ))
            ) : (
              <span className="text-muted-foreground font-normal">{placeholder}</span>
            )}
          </div>
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-full p-0" align="start">
        <Command>
          <CommandInput placeholder="Search..." />
          <CommandList>
            <CommandEmpty>No options found.</CommandEmpty>
            <CommandGroup>
              {options.map((opt) => (
                <CommandItem key={opt.value} value={opt.value} onSelect={() => toggleOption(opt.value)}>
                  <Check className={cn("mr-2 h-4 w-4", value.includes(opt.value) ? "opacity-100" : "opacity-0")} />
                  {opt.label}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
```

---

## Way 1 — bare `<Controller>`

```tsx
// components/ui/form-multiselect.tsx
import { type Control, Controller, type FieldValues, type Path } from "react-hook-form";
import { Label } from "@/components/ui/label";
import { MultiSelect, type MultiSelectOption } from "@/components/ui/multi-select";

interface FormMultiSelectProps<T extends FieldValues> {
  control: Control<T>;
  name: Path<T>;
  label?: string;
  description?: string;
  options: MultiSelectOption[];
  placeholder?: string;
}

export function FormMultiSelect<T extends FieldValues>({
  control,
  name,
  label,
  description,
  options,
  placeholder,
}: FormMultiSelectProps<T>) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <div className="space-y-1">
          {label && <Label>{label}</Label>}
          <MultiSelect
            options={options}
            value={field.value ?? []} // field.value is string[]
            onChange={field.onChange} // receives string[] directly — no event
            placeholder={placeholder}
          />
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
// components/ui/field-multiselect.tsx
import { type Control, type FieldValues, type Path } from "react-hook-form";
import { FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { MultiSelect, type MultiSelectOption } from "@/components/ui/multi-select";

interface FieldMultiSelectProps<T extends FieldValues> {
  control: Control<T>;
  name: Path<T>;
  label?: string;
  description?: string;
  options: MultiSelectOption[];
  placeholder?: string;
}

export function FieldMultiSelect<T extends FieldValues>({
  control,
  name,
  label,
  description,
  options,
  placeholder,
}: FieldMultiSelectProps<T>) {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem>
          {label && <FormLabel>{label}</FormLabel>}
          <FormControl>
            <MultiSelect
              options={options}
              value={field.value ?? []}
              onChange={field.onChange}
              placeholder={placeholder}
            />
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

## Usage — both in one form

```tsx
"use client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form } from "@/components/ui/form";
import { FormMultiSelect } from "@/components/ui/form-multiselect";
import { FieldMultiSelect } from "@/components/ui/field-multiselect";

const schema = z.object({
  // Way 1 field
  skills: z.array(z.string()).min(1, "Select at least one skill"),

  // Way 2 field
  languages: z.array(z.string()).min(1, "Select at least one language").max(3, "You can select up to 3 languages"),
});

type FormValues = z.infer<typeof schema>;

const skillOptions = [
  { label: "React", value: "react" },
  { label: "TypeScript", value: "typescript" },
  { label: "Node.js", value: "nodejs" },
  { label: "PostgreSQL", value: "postgresql" },
];

const languageOptions = [
  { label: "English", value: "en" },
  { label: "Spanish", value: "es" },
  { label: "French", value: "fr" },
  { label: "German", value: "de" },
];

export function ProfileForm() {
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      skills: [],
      languages: [],
    },
  });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(console.log)} className="space-y-4">
        {/* Way 1 — bare Controller, no <Form> dependency */}
        <FormMultiSelect
          control={form.control}
          name="skills"
          label="Skills"
          options={skillOptions}
          description="Select all that apply."
        />

        {/* Way 2 — FormField, gets FormMessage via context */}
        <FieldMultiSelect
          control={form.control}
          name="languages"
          label="Languages"
          options={languageOptions}
          description="Maximum 3."
        />

        <button type="submit">Save profile</button>
      </form>
    </Form>
  );
}
```

---

## Why multiselect is different from the others

|                       | Select                   | MultiSelect                                                                          |
| --------------------- | ------------------------ | ------------------------------------------------------------------------------------ |
| `field.value` type    | `string`                 | `string[]`                                                                           |
| How value updates     | `onValueChange(string)`  | `onChange(string[])` — full array each time                                          |
| shadcn primitive      | Ships with shadcn        | Built from `Popover` + `Command`                                                     |
| `defaultValue` needed | Yes — Radix uncontrolled | No — fully controlled via `value` prop                                               |
| Zod type              | `z.string()`             | `z.array(z.string())`                                                                |
| `?? []` fallback      | Not needed               | Always add — RHF initializes async, `field.value` can be `undefined` on first render |

The `field.value ?? []` guard is the one detail that always bites — without it you get a React warning about switching from uncontrolled to controlled when the value first resolves from `undefined` to `[]`.
