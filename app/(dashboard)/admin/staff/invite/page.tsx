"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Mail, UserPlus, Send } from "lucide-react";

export default function InviteStaffPage() {
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [role, setRole] = useState<"staff" | "admin">("staff");
  const [isLoading, setIsLoading] = useState(false);

  const handleInvite = async () => {
    if (!email || !fullName) {
      alert("Please fill in all fields");
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch("/api/admin/invite-staff", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          fullName,
          role,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to send invitation");
      }

      alert(`Invitation sent successfully to ${email}`);
      setEmail("");
      setFullName("");
    } catch (error: any) {
      alert(error.message || "Failed to send invitation");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b bg-card">
        <div className="container mx-auto px-6 py-4">
          <h1 className="text-3xl font-bold">Invite Staff Member</h1>
          <p className="text-muted-foreground mt-1">
            Send an invitation to a new staff member or administrator
          </p>
        </div>
      </div>

      <div className="container mx-auto px-6 py-8 max-w-2xl">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <UserPlus className="h-5 w-5" />
              Staff Invitation
            </CardTitle>
            <CardDescription>
              Enter the details of the person you want to invite
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">
                Full Name
              </label>
              <div className="relative">
                <UserPlus className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="pl-10"
                  placeholder="Enter full name"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10"
                  placeholder="Enter email address"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Role
              </label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as "staff" | "admin")}
                className="w-full px-4 py-2 rounded-md border border-border bg-background text-foreground"
              >
                <option value="staff">Staff</option>
                <option value="admin">Administrator</option>
              </select>
              <p className="text-xs text-muted-foreground mt-1">
                {role === "admin" 
                  ? "Administrators have full system access"
                  : "Staff members can manage bookings and routes"}
              </p>
            </div>

            <Button 
              onClick={handleInvite} 
              disabled={isLoading}
              className="w-full"
            >
              <Send className="h-4 w-4 mr-2" />
              {isLoading ? "Sending..." : "Send Invitation"}
            </Button>
          </CardContent>
        </Card>

        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Invitation Process</CardTitle>
          </CardHeader>
          <CardContent>
            <ol className="list-decimal list-inside space-y-2 text-sm text-muted-foreground">
              <li>An invitation email will be sent to the provided email address</li>
              <li>The recipient will need to sign up using the same email address</li>
              <li>Once signed up, they will automatically have the assigned role</li>
              <li>You can manage staff roles from the Staff Management page</li>
            </ol>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

