# Forms Migration to Next.js Form Component

This document describes the migration of all forms in the application to use Next.js's latest `<Form>` component with Zod validation and Server Actions.

## Overview

All forms have been updated to use:
- **Next.js `<Form>` component** from `next/form` for progressive enhancement and prefetching
- **Zod** for validation (server-side and client-side feedback)
- **Server Actions** for form submissions
- **Reusable form components** for consistency across the app

## Reusable Form Components

Located in `components/forms/NextForm.tsx`:

- `Form` - Next.js Form wrapper
- `FormInputField` - Text input with label and error handling
- `FormTextareaField` - Textarea with label and error handling
- `FormSelectField` - Select dropdown with label and error handling
- `FormCheckboxField` - Checkbox with label and description
- `FormSubmitButton` - Submit button with loading state using `useFormStatus`

### Usage Example

```tsx
import { Form, FormInputField, FormSubmitButton } from "@/components/forms/NextForm";
import { createAction } from "@/app/actions/example";

export function ExampleForm() {
  const [state, formAction] = useActionState(createAction, null);

  return (
    <Form action={formAction} className="space-y-4">
      {state?.errors?._form && (
        <div className="p-3 rounded-md bg-destructive/10 text-destructive text-sm">
          {state.errors._form}
        </div>
      )}

      <FormInputField
        name="email"
        label="Email"
        type="email"
        required
        error={state?.errors?.email}
      />

      <FormSubmitButton>Submit</FormSubmitButton>
    </Form>
  );
}
```

## Server Actions

All Server Actions are located in `app/actions/`:

- `app/actions/bookings.ts` - Booking form actions
- `app/actions/routes.ts` - Route management actions
- `app/actions/schedules.ts` - Schedule management actions
- `app/actions/profile.ts` - Profile update actions
- `app/actions/search.ts` - Search form action

### Server Action Pattern

```tsx
"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@clerk/nextjs/server";
import { getFormErrors, formDataToObject } from "@/lib/form-utils";
import { z } from "zod";
import { schema } from "@/lib/validations";

export async function createAction(formData: FormData) {
  const { userId } = await auth();
  
  if (!userId) {
    return { success: false, errors: { _form: "Unauthorized" } };
  }

  const data = formDataToObject(formData);
  const errors = getFormErrors(formData, schema);

  if (Object.keys(errors).length > 0) {
    return { success: false, errors };
  }

  try {
    const validated = schema.parse(data);
    // Perform action (e.g., save to database)
    
    revalidatePath("/relevant-path");
    return { success: true, data: validated };
  } catch (error) {
    // Handle errors
    return { success: false, errors: { _form: "Error message" } };
  }
}
```

## Updated Forms

### 1. Booking Form (`components/booking/BookingForm.tsx`)
- ✅ Updated to use Next.js Form
- ✅ Uses `createBookingAction` from `app/actions/bookings.ts`
- ✅ All fields use reusable form components
- ✅ Handles hidden fields for `travelDate` and `seatNumber`

### 2. Homepage Search Form (`app/page.tsx`)
- ✅ Updated to use Next.js Form
- ✅ Uses `searchRoutesAction` for navigation
- ✅ Uses `FormSelectField` for origin/destination dropdowns

### 3. Profile Form (`app/(dashboard)/dashboard/profile/page.tsx`)
- ✅ Updated to use Next.js Form
- ✅ Uses `updateProfileAction` from `app/actions/profile.ts`
- ✅ All fields use reusable form components

### 4. Route Form (`components/dashboard/RouteFormNext.tsx`)
- ✅ New Next.js Form version created
- ✅ Uses `createRouteAction` and `updateRouteAction`
- ✅ Handles dynamic arrays (stops, amenities) with hidden inputs
- ✅ Supports both create and update modes

### 5. Schedule Form
- ⏳ Pending update (can use similar pattern to RouteFormNext)

### 6. Review Form
- ⏳ Pending update (can use similar pattern)

## Form Utilities

Located in `lib/form-utils.ts`:

- `getFormErrors(formData, schema)` - Validates FormData against Zod schema and returns errors
- `formDataToObject(formData)` - Converts FormData to plain object with proper array handling

### Array Handling

Forms with dynamic arrays (like stops/amenities in RouteForm) use hidden inputs:

```tsx
{stops.map((stop, index) => (
  <input key={index} type="hidden" name={`stops[${index}]`} value={stop} />
))}
```

The form utilities handle bracket notation (`stops[0]`, `stops[1]`) automatically.

## Validation Schemas

All validation schemas are in `lib/validations.ts`:

- `bookingFormSchema` - Booking form validation
- `routeFormSchema` - Route form validation
- `scheduleFormSchema` - Schedule form validation
- `profileSchema` - Profile form validation (in actions)

## Benefits

1. **Progressive Enhancement** - Forms work without JavaScript
2. **Automatic Prefetching** - Next.js prefetches form destinations
3. **Server-Side Validation** - Zod validates on the server for security
4. **Client-Side Feedback** - Errors are displayed immediately
5. **Reusable Components** - Consistent form UI across the app
6. **Type Safety** - TypeScript types from Zod schemas
7. **Better UX** - Loading states, error handling, accessibility

## Migration Guide for Remaining Forms

1. Import reusable components from `@/components/forms/NextForm`
2. Create Server Action in `app/actions/`
3. Use `useActionState` hook to handle form state
4. Replace form fields with reusable components
5. Add error display for `state?.errors?._form`
6. Test form submission and error handling

## Notes

- For forms that need complex client-side interactions (like dynamic arrays), keep client state but submit via Server Action
- Hidden inputs can be used to include computed values in form submission
- Checkboxes: Use `defaultChecked` for form defaults, server receives `"on"` value when checked
- Select fields: Use native `<select>` for better form submission compatibility

