"use client";

import { useUser } from "@clerk/nextjs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormInputField, FormSubmitButton } from "@/components/forms/NextForm";
import { User, Mail, Phone } from "lucide-react";
import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useActionState } from "react";
import { updateProfileAction } from "@/app/actions/profile";
import posthog from "posthog-js";

export default function ProfilePage() {
  const { user } = useUser();
  const { userProfile } = useAuth();
  const [state, formAction] = useActionState(updateProfileAction, null);

  useEffect(() => {
    if (state?.success) {
      // PostHog: Track profile update
      posthog.capture("profile_updated", {
        has_phone: !!userProfile?.phone,
        role: userProfile?.role || "user",
      });
      alert("Profile updated successfully!");
    } else if (state?.success === false && state.errors?._form) {
      posthog.captureException(new Error(state.errors._form));
      alert("Failed to update profile");
    }
  }, [state, userProfile]);

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-6 py-8 max-w-2xl">
        {/* Page Title */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold">Profile Settings</h1>
          <p className="text-muted-foreground mt-1">
            Manage your personal information
          </p>
        </div>
        <Card>
          <CardHeader>
            <CardTitle>Personal Information</CardTitle>
            <CardDescription>
              Update your profile information
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form action={formAction} className="space-y-4">
              {state?.errors?._form && (
                <div className="p-3 rounded-md bg-destructive/10 text-destructive text-sm">
                  {state.errors._form}
                </div>
              )}

              <FormInputField
                name="fullName"
                label="Full Name"
                type="text"
                required
                icon={<User className="h-4 w-4" />}
                placeholder="Enter your full name"
                defaultValue={userProfile?.fullName || (user ? user.firstName + " " + (user.lastName || "") : "")}
                error={state?.errors?.fullName}
              />

              <FormInputField
                name="email"
                label="Email Address"
                type="email"
                required
                icon={<Mail className="h-4 w-4" />}
                placeholder="Enter your email"
                defaultValue={userProfile?.email || user?.primaryEmailAddress?.emailAddress}
                error={state?.errors?.email}
              />

              <FormInputField
                name="phone"
                label="Phone Number"
                type="tel"
                icon={<Phone className="h-4 w-4" />}
                placeholder="Enter your phone number"
                defaultValue={userProfile?.phone}
                error={state?.errors?.phone}
              />

              {userProfile && (
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Account Role
                  </label>
                  <input
                    type="text"
                    value={userProfile.role}
                    disabled
                    className="w-full px-3 py-2 border rounded-md bg-muted text-muted-foreground"
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    Your role is managed by administrators
                  </p>
                </div>
              )}

              <FormSubmitButton className="w-full min-h-[44px] sm:min-h-[48px]">
                Save Changes
              </FormSubmitButton>
            </Form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

