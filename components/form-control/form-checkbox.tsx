import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { type Control, Controller, type FieldValues, type Path } from "react-hook-form";

interface FormCheckboxProps<T extends FieldValues> {
  control: Control<T>;
  name: Path<T>;
  label?: string;
  description?: string;
}

export function FormCheckbox<T extends FieldValues>({ control, name, label, description }: FormCheckboxProps<T>) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <Checkbox
              id={name}
              checked={field.value} // boolean ← field.value
              onCheckedChange={field.onChange} // boolean → field.onChange
              ref={field.ref} // ⚠️ spread doesn't work here — pass ref manually
            />
            {label && <Label htmlFor={name}>{label}</Label>}
          </div>
          {description && <p className="text-muted-foreground text-sm">{description}</p>}
          {fieldState.error && <p className="text-destructive text-sm">{fieldState.error.message}</p>}
        </div>
      )}
    />
  );
}
