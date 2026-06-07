import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Controller, type Control, type FieldPathByValue, type FieldValues } from "react-hook-form";

interface FieldCheckboxProps<T extends FieldValues> {
  control: Control<T>;
  name: FieldPathByValue<T, boolean>;
  label?: string;
  description?: string;
}

export function FieldCheckbox<T extends FieldValues>({ control, name, label, description }: FieldCheckboxProps<T>) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <Field orientation="horizontal" data-invalid={fieldState.invalid}>
          <Checkbox
            id={field.name}
            name={field.name}
            checked={field.value}
            onCheckedChange={field.onChange}
            ref={field.ref}
            aria-invalid={fieldState.invalid}
          />
          <div className="space-y-1">
            {label && (
              <FieldLabel htmlFor={field.name} className="cursor-pointer font-normal">
                {label}
              </FieldLabel>
            )}
            {description && <FieldDescription>{description}</FieldDescription>}
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </div>
        </Field>
      )}
    />
  );
}
