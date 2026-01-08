"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import { forwardRef } from "react";
import type { ZodError } from "zod";

interface FormFieldProps {
  name: string;
  label: string;
  error?: string;
  required?: boolean;
  icon?: React.ReactNode;
  className?: string;
}

export const FormField = forwardRef<HTMLDivElement, FormFieldProps & { children: React.ReactNode }>(
  ({ name, label, error, required, icon, className, children }, ref) => {
    return (
      <div ref={ref} className={cn("space-y-2", className)}>
        <Label htmlFor={name} className="flex items-center gap-2">
          {icon}
          <span>
            {label}
            {required && <span className="text-destructive ml-1">*</span>}
          </span>
        </Label>
        {children}
        {error && (
          <p className="text-sm text-destructive mt-1" role="alert">
            {error}
          </p>
        )}
      </div>
    );
  }
);
FormField.displayName = "FormField";

interface FormInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  name: string;
  label: string;
  error?: string;
  icon?: React.ReactNode;
}

export function FormInput({ name, label, error, icon, className, ...props }: FormInputProps) {
  return (
    <FormField name={name} label={label} error={error} required={props.required} icon={icon}>
      <Input
        id={name}
        name={name}
        className={cn(error && "border-destructive", className)}
        aria-invalid={error ? "true" : "false"}
        aria-describedby={error ? `${name}-error` : undefined}
        {...props}
      />
      {error && <span id={`${name}-error`} className="sr-only">{error}</span>}
    </FormField>
  );
}

interface FormTextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  name: string;
  label: string;
  error?: string;
  icon?: React.ReactNode;
}

export function FormTextarea({ name, label, error, icon, className, ...props }: FormTextareaProps) {
  return (
    <FormField name={name} label={label} error={error} required={props.required} icon={icon}>
      <Textarea
        id={name}
        name={name}
        className={cn(error && "border-destructive", className)}
        aria-invalid={error ? "true" : "false"}
        aria-describedby={error ? `${name}-error` : undefined}
        {...props}
      />
      {error && <span id={`${name}-error`} className="sr-only">{error}</span>}
    </FormField>
  );
}

interface FormSelectProps {
  name: string;
  label: string;
  error?: string;
  required?: boolean;
  icon?: React.ReactNode;
  placeholder?: string;
  options: { value: string; label: string }[];
  defaultValue?: string;
}

export function FormSelect({ 
  name, 
  label, 
  error, 
  required, 
  icon, 
  placeholder = "Select...",
  options,
  defaultValue 
}: FormSelectProps) {
  return (
    <FormField name={name} label={label} error={error} required={required} icon={icon}>
      <Select name={name} defaultValue={defaultValue} required={required}>
        <SelectTrigger className={cn(error && "border-destructive")}>
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {error && <span id={`${name}-error`} className="sr-only">{error}</span>}
    </FormField>
  );
}

interface FormCheckboxProps {
  name: string;
  label: string;
  description?: string;
  error?: string;
  defaultValue?: boolean;
}

export function FormCheckbox({ name, label, description, error, defaultValue }: FormCheckboxProps) {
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
          {description && (
            <p className="text-xs text-muted-foreground mt-1">{description}</p>
          )}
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

export function getFormErrors(formData: FormData, schema: any): Record<string, string> {
  const errors: Record<string, string> = {};
  
  try {
    // Convert FormData to object
    const data: Record<string, any> = {};
    for (const [key, value] of formData.entries()) {
      if (key.endsWith("[]")) {
        // Handle array fields
        const fieldName = key.slice(0, -2);
        if (!data[fieldName]) data[fieldName] = [];
        data[fieldName].push(value);
      } else if (data[key]) {
        // Handle multiple values (e.g., checkboxes)
        if (!Array.isArray(data[key])) {
          data[key] = [data[key]];
        }
        data[key].push(value);
      } else {
        data[key] = value;
      }
    }
    
    // Validate with Zod
    schema.parse(data);
  } catch (error) {
    if (error && typeof error === "object" && "errors" in error) {
      const zodError = error as ZodError;
      zodError.errors.forEach((err) => {
        const path = err.path.join(".");
        errors[path] = err.message;
      });
    }
  }
  
  return errors;
}

