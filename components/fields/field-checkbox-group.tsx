import { Checkbox } from "@/components/ui/checkbox";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field";
import { Controller, type Control, type FieldValues, type Path } from "react-hook-form";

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
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => {
        const selected: string[] = field.value ?? [];

        function handleToggle(val: string) {
          const updated = selected.includes(val) ? selected.filter((v) => v !== val) : [...selected, val];
          field.onChange(updated);
        }

        return (
          // FieldSet groups related checkboxes semantically
          <FieldSet>
            {label && <FieldLegend variant="label">{label}</FieldLegend>}
            {description && <FieldDescription>{description}</FieldDescription>}
            {/* data-slot="checkbox-group" gives proper spacing */}
            <FieldGroup data-slot="checkbox-group">
              {options.map((opt) => (
                <Field key={opt.value} orientation="horizontal" data-invalid={fieldState.invalid}>
                  <Checkbox
                    id={`${String(name)}-${opt.value}`}
                    name={field.name}
                    checked={selected.includes(opt.value)}
                    onCheckedChange={() => handleToggle(opt.value)}
                    aria-invalid={fieldState.invalid}
                  />
                  <FieldLabel htmlFor={`${String(name)}-${opt.value}`} className="cursor-pointer font-normal">
                    {opt.label}
                  </FieldLabel>
                </Field>
              ))}
            </FieldGroup>
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </FieldSet>
        );
      }}
    />
  );
}
