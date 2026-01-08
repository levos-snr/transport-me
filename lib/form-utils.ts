import { z } from "zod";

/**
 * Helper function to get form errors from Zod validation
 */
export function getFormErrors<T extends z.ZodTypeAny>(
  formData: FormData,
  schema: T
): Record<string, string> {
  const errors: Record<string, string> = {};
  
  try {
    // Convert FormData to object
    const data: Record<string, any> = {};
    
  for (const [key, value] of formData.entries()) {
    // Handle array fields with bracket notation (e.g., stops[0], stops[1])
    const arrayMatch = key.match(/^(.+)\[(\d+)\]$/);
    if (arrayMatch) {
      const [, fieldName] = arrayMatch;
      if (!data[fieldName]) data[fieldName] = [];
      data[fieldName].push(value);
    } else if (key.endsWith("[]")) {
      // Handle array fields with [] suffix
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
      // Convert string numbers to numbers
      const numValue = typeof value === "string" && /^\d+(\.\d+)?$/.test(value) 
        ? parseFloat(value) 
        : value;
      data[key] = numValue === "" ? undefined : numValue;
    }
  }
    
    // Handle checkboxes (they don't send value if unchecked)
    // Convert boolean fields
    const booleanFields = Object.keys(data).filter(key => 
      typeof schema.shape?.[key]?._def?.typeName === "object" && 
      schema.shape?.[key]?._def?.typeName === "ZodBoolean"
    );
    
    // Validate with Zod
    schema.parse(data);
  } catch (error) {
    if (error instanceof z.ZodError) {
      error.errors.forEach((err) => {
        const path = err.path.join(".");
        errors[path] = err.message;
      });
    }
  }
  
  return errors;
}

/**
 * Convert FormData to object with proper types
 */
export function formDataToObject(formData: FormData): Record<string, any> {
  const data: Record<string, any> = {};
  
  for (const [key, value] of formData.entries()) {
    // Handle array fields with bracket notation (e.g., stops[0], stops[1])
    const arrayMatch = key.match(/^(.+)\[(\d+)\]$/);
    if (arrayMatch) {
      const [, fieldName] = arrayMatch;
      if (!data[fieldName]) data[fieldName] = [];
      data[fieldName].push(value);
    } else if (key.endsWith("[]")) {
      const fieldName = key.slice(0, -2);
      if (!data[fieldName]) data[fieldName] = [];
      data[fieldName].push(value);
    } else if (data[key]) {
      if (!Array.isArray(data[key])) {
        data[key] = [data[key]];
      }
      data[key].push(value);
    } else {
      data[key] = value;
    }
  }
  
  return data;
}

