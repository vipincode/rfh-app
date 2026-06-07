import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { type ComponentProps } from "react";
import { Controller, type Control, type FieldValues, type Path } from "react-hook-form";

type InputOwnProps = Omit<ComponentProps<typeof Input>, "name" | "id">;

interface FieldInputProps<T extends FieldValues> extends InputOwnProps {
  control: Control<T>;
  name: Path<T>;
  label?: string;
  description?: string;
}

export function FieldInput<T extends FieldValues>({
  control,
  name,
  label,
  description,
  className,
  ...inputProps
}: FieldInputProps<T>) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        // data-invalid drives the red border/label color via CSS
        <Field data-invalid={fieldState.invalid}>
          {label && <FieldLabel htmlFor={field.name}>{label}</FieldLabel>}
          <Input
            {...inputProps}
            {...field}
            id={field.name}
            aria-invalid={fieldState.invalid} // accessibility
            className={cn(className)}
          />
          {description && <FieldDescription>{description}</FieldDescription>}
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )}
    />
  );
}
