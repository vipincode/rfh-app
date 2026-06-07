import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { type Control, Controller, type FieldValues, type Path } from "react-hook-form";

interface FormInputProps<T extends FieldValues> {
  control: Control<T>;
  name: Path<T>; // keyof your schema — type-safe field name
  label?: string;
  placeholder?: string;
  type?: string;
}

export function FormInput<T extends FieldValues>({
  control,
  name,
  label,
  placeholder,
  type = "text",
}: FormInputProps<T>) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <div className="space-y-1">
          {label && <Label htmlFor={name}>{label}</Label>}
          <Input
            {...field}
            id={name}
            type={type}
            placeholder={placeholder}
            className={fieldState.error ? "border-destructive" : ""}
          />
          {fieldState.error && <p className="text-destructive text-sm">{fieldState.error.message}</p>}
        </div>
      )}
    />
  );
}
