"use client";

import Form from "next/form";
import { useFormStatus } from "react-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import { forwardRef } from "react";

// Form Button with loading state
export function FormSubmitButton({ children, className, ...props }: React.ComponentProps<typeof Button>) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className={className} {...props}>
      {pending ? "Processing..." : children}
    </Button>
  );
}

// Form Input Field
interface FormInputFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  name: string;
  label: string;
  error?: string;
  icon?: React.ReactNode;
}

export const FormInputField = forwardRef<HTMLInputElement, FormInputFieldProps>(
  ({ name, label, error, icon, className, required, ...props }, ref) => {
    return (
      <div className="space-y-2">
        <Label htmlFor={name} className="flex items-center gap-2">
          {icon}
          <span>
            {label}
            {required && <span className="text-destructive ml-1">*</span>}
          </span>
        </Label>
        <Input
          ref={ref}
          id={name}
          name={name}
          required={required}
          className={cn(error && "border-destructive", className)}
          aria-invalid={error ? "true" : "false"}
          aria-describedby={error ? `${name}-error` : undefined}
          {...props}
        />
        {error && (
          <p className="text-sm text-destructive mt-1" role="alert" id={`${name}-error`}>
            {error}
          </p>
        )}
      </div>
    );
  }
);
FormInputField.displayName = "FormInputField";

// Form Textarea Field
interface FormTextareaFieldProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  name: string;
  label: string;
  error?: string;
  icon?: React.ReactNode;
}

export const FormTextareaField = forwardRef<HTMLTextAreaElement, FormTextareaFieldProps>(
  ({ name, label, error, icon, className, required, ...props }, ref) => {
    return (
      <div className="space-y-2">
        <Label htmlFor={name} className="flex items-center gap-2">
          {icon}
          <span>
            {label}
            {required && <span className="text-destructive ml-1">*</span>}
          </span>
        </Label>
        <Textarea
          ref={ref}
          id={name}
          name={name}
          required={required}
          className={cn(error && "border-destructive", className)}
          aria-invalid={error ? "true" : "false"}
          aria-describedby={error ? `${name}-error` : undefined}
          {...props}
        />
        {error && (
          <p className="text-sm text-destructive mt-1" role="alert" id={`${name}-error`}>
            {error}
          </p>
        )}
      </div>
    );
  }
);
FormTextareaField.displayName = "FormTextareaField";

// Form Select Field - using native select for form submission
interface FormSelectFieldProps {
  name: string;
  label: string;
  error?: string;
  required?: boolean;
  icon?: React.ReactNode;
  placeholder?: string;
  options: { value: string; label: string }[];
  defaultValue?: string;
}

export function FormSelectField({
  name,
  label,
  error,
  required,
  icon,
  placeholder = "Select...",
  options,
  defaultValue,
}: FormSelectFieldProps) {
  return (
    <div className="space-y-2">
      <Label htmlFor={name} className="flex items-center gap-2">
        {icon}
        <span>
          {label}
          {required && <span className="text-destructive ml-1">*</span>}
        </span>
      </Label>
      <select
        id={name}
        name={name}
        required={required}
        defaultValue={defaultValue || ""}
        className={cn(
          "flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background",
          "file:border-0 file:bg-transparent file:text-sm file:font-medium",
          "placeholder:text-muted-foreground",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
          "disabled:cursor-not-allowed disabled:opacity-50",
          error && "border-destructive"
        )}
        aria-invalid={error ? "true" : "false"}
        aria-describedby={error ? `${name}-error` : undefined}
      >
        {placeholder && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {error && (
        <p className="text-sm text-destructive mt-1" role="alert" id={`${name}-error`}>
          {error}
        </p>
      )}
    </div>
  );
}

// Form Checkbox Field
interface FormCheckboxFieldProps {
  name: string;
  label: string;
  description?: string;
  error?: string;
  defaultValue?: boolean;
}

export function FormCheckboxField({ name, label, description, error, defaultValue }: FormCheckboxFieldProps) {
  return (
    <div className="space-y-2">
      <div className="flex items-center space-x-2 p-4 border rounded-lg">
        <Checkbox
          id={name}
          name={name}
          defaultChecked={defaultValue}
          aria-invalid={error ? "true" : "false"}
          aria-describedby={error ? `${name}-error` : undefined}
        />
        <Label htmlFor={name} className="flex-1 cursor-pointer">
          <div>{label}</div>
          {description && <p className="text-xs text-muted-foreground mt-1">{description}</p>}
        </Label>
      </div>
      {error && (
        <p className="text-sm text-destructive mt-1" role="alert" id={`${name}-error`}>
          {error}
        </p>
      )}
    </div>
  );
}

// Re-export Next.js Form
export { Form };

