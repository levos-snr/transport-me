"use client";

import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useUser } from "@clerk/nextjs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FileText, Settings, Shield } from "lucide-react";
import { useState, useEffect } from "react";

function SystemManagementContent() {
  const { user } = useUser();
  const auditLogs = useQuery(api.audit.getLogs, { limit: 50 });
  const settings = useQuery(api.systemSettings.getAll, {});
  const setSetting = useMutation(api.systemSettings.set);
  
  const [bookingCutoff, setBookingCutoff] = useState("18:00");
  const [maxBookingDays, setMaxBookingDays] = useState("30");
  const [isSaving, setIsSaving] = useState(false);

  // Load settings
  useEffect(() => {
    if (settings) {
      const cutoff = settings.find((s) => s.key === "bookingCutoffTime");
      const maxDays = settings.find((s) => s.key === "maxBookingDaysAhead");
      if (cutoff) setBookingCutoff(cutoff.value as string);
      if (maxDays) setMaxBookingDays(maxDays.value?.toString() || "30");
    }
  }, [settings]);

  const handleSaveSettings = async () => {
    if (!user) return;
    setIsSaving(true);
    try {
      await setSetting({
        key: "bookingCutoffTime",
        value: bookingCutoff,
        description: "Latest time for booking on same day",
        category: "booking",
        updatedBy: user.id,
      });
      await setSetting({
        key: "maxBookingDaysAhead",
        value: parseInt(maxBookingDays),
        description: "Maximum days in advance for booking",
        category: "booking",
        updatedBy: user.id,
      });
      alert("Settings saved successfully");
    } catch (error) {
      alert("Failed to save settings");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b bg-card">
        <div className="container mx-auto px-6 py-4">
          <div>
            <h1 className="text-3xl font-bold">System Settings</h1>
            <p className="text-muted-foreground mt-1">
              Configure system-wide settings
            </p>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 py-8">
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5" />
                System Settings
              </CardTitle>
              <CardDescription>Configure system-wide settings</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Booking Cutoff Time
                  </label>
                  <Input
                    type="time"
                    value={bookingCutoff}
                    onChange={(e) => setBookingCutoff(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Maximum Booking Days Ahead
                  </label>
                  <Input
                    type="number"
                    min="1"
                    value={maxBookingDays}
                    onChange={(e) => setMaxBookingDays(e.target.value)}
                  />
                </div>
                <Button className="w-full" onClick={handleSaveSettings} disabled={isSaving}>
                  {isSaving ? "Saving..." : "Save Settings"}
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Security Settings
              </CardTitle>
              <CardDescription>Manage security and access controls</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span>Enable Two-Factor Authentication</span>
                  <input type="checkbox" defaultChecked />
                </div>
                <div className="flex items-center justify-between">
                  <span>Require Email Verification</span>
                  <input type="checkbox" defaultChecked />
                </div>
                <div className="flex items-center justify-between">
                  <span>Audit Logging</span>
                  <input type="checkbox" defaultChecked />
                </div>
                <Button className="w-full">Update Security</Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Audit Logs */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Audit Logs
            </CardTitle>
            <CardDescription>
              Recent system activities and changes
            </CardDescription>
          </CardHeader>
          <CardContent>
            {auditLogs === undefined ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
              </div>
            ) : auditLogs.length === 0 ? (
              <p className="text-gray-500 text-center py-8">No audit logs available</p>
            ) : (
              <div className="space-y-2">
                {auditLogs.map((log) => (
                  <div
                    key={log._id}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded border"
                  >
                    <div>
                      <p className="font-medium">{log.action}</p>
                      <p className="text-sm text-gray-600">
                        {log.entityType} • {new Date(log.timestamp).toLocaleString()}
                      </p>
                    </div>
                    <Button variant="ghost" size="sm">
                      View Details
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default function SystemManagementPage() {
  return <SystemManagementContent />;
}

