"use client";

import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { ArrowLeft, UserPlus, Shield, User } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import type { Id } from "@/convex/_generated/dataModel";

function ManageStaffContent() {
  const staff = useQuery(api.users.getByRole, { role: "staff" });
  const allUsers = useQuery(api.users.getByRole, { role: "user" });
  const updateRole = useMutation(api.users.updateRole);

  const handleUpdateRole = async (userId: Id<"users">, newRole: "user" | "staff" | "admin") => {
    try {
      await updateRole({ userId, role: newRole });
      alert("Role updated successfully");
    } catch (error) {
      alert("Failed to update role");
    }
  };


  return (
    <div className="min-h-screen bg-background">
      <div className="border-b bg-card">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">Staff Management</h1>
              <p className="text-muted-foreground mt-1">
                Manage staff members and roles
              </p>
            </div>
            <Link href="/admin/staff/invite">
              <Button>
                <UserPlus className="h-4 w-4 mr-2" />
                Invite Staff
              </Button>
            </Link>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 py-8">
        {/* Staff List */}
        <div className="mb-8">
          <h2 className="text-2xl font-semibold mb-4">Staff Members</h2>
          {staff === undefined ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
              <p className="mt-4 text-gray-600">Loading staff...</p>
            </div>
          ) : staff.length === 0 ? (
            <Card>
              <CardContent className="py-8 text-center text-gray-500">
                No staff members found
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {staff.map((member) => (
                <Card key={member._id}>
                  <CardContent className="py-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                          <User className="h-5 w-5 text-blue-600" />
                        </div>
                        <div>
                          <p className="font-semibold">{member.fullName}</p>
                          <p className="text-sm text-gray-600">{member.email}</p>
                          <p className="text-xs text-gray-500">{member.phone}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className={`px-3 py-1 rounded-full text-sm ${
                          member.role === "admin"
                            ? "bg-purple-100 text-purple-800"
                            : "bg-blue-100 text-blue-800"
                        }`}>
                          <Shield className="h-4 w-4 inline mr-1" />
                          {member.role}
                        </span>
                        <Select
                          value={member.role}
                          onChange={(e) =>
                            handleUpdateRole(member._id, e.target.value as any)
                          }
                          className="w-32"
                        >
                          <option value="staff">Staff</option>
                          <option value="admin">Admin</option>
                        </Select>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* All Users (for reference) */}
        <div>
          <h2 className="text-2xl font-semibold mb-4">All Users</h2>
          {allUsers === undefined ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
            </div>
          ) : (
            <Card>
              <CardContent className="py-4">
                <p className="text-gray-600">
                  Total registered users: <strong>{allUsers.length}</strong>
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ManageStaffPage() {
  return <ManageStaffContent />;
}

