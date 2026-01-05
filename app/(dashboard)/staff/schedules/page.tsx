"use client";

import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { ScheduleForm } from "@/components/dashboard/ScheduleForm";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Calendar, Plus, Edit, Trash2, Clock, Bus, Car } from "lucide-react";
import { useState } from "react";
import { format } from "date-fns";
import type { Id } from "@/convex/_generated/dataModel";

function SchedulesContent() {
  const schedules = useQuery(api.schedules.getAll, {});
  const routes = useQuery(api.routes.getAll, {});
  const vehicles = useQuery(api.vehicles.getAll, {});
  const createSchedule = useMutation(api.schedules.create);
  const updateSchedule = useMutation(api.schedules.update);
  const deleteSchedule = useMutation(api.schedules.remove);
  
  const [selectedDate, setSelectedDate] = useState(format(new Date(), "yyyy-MM-dd"));
  const [isCreating, setIsCreating] = useState(false);
  const [editingScheduleId, setEditingScheduleId] = useState<Id<"schedules"> | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const filteredSchedules = schedules?.filter((schedule) => 
    schedule.date === selectedDate
  ) || [];

  const getRouteName = (routeId: Id<"routes">) => {
    const route = routes?.find((r) => r._id === routeId);
    return route ? `${route.origin} → ${route.destination}` : "Unknown Route";
  };

  const getVehicleInfo = (vehicleId: Id<"vehicles"> | undefined) => {
    if (!vehicleId) return null;
    return vehicles?.find((v) => v._id === vehicleId);
  };

  const handleSubmit = async (data: {
    routeId: Id<"routes">;
    departureTime: string;
    arrivalTime: string;
    totalSeats: number;
    date: string;
    vehicleId?: Id<"vehicles"> | null;
    driverId?: string | null;
  }) => {
    setIsLoading(true);
    try {
      if (editingScheduleId) {
        await updateSchedule({
          scheduleId: editingScheduleId,
          ...data,
        });
      } else {
        await createSchedule(data);
      }
      setIsCreating(false);
      setEditingScheduleId(null);
    } catch (error: any) {
      alert(error.message || "Failed to save schedule");
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = (scheduleId: Id<"schedules">) => {
    setEditingScheduleId(scheduleId);
    setIsCreating(true);
  };

  const handleDelete = async (scheduleId: Id<"schedules">) => {
    if (!confirm("Are you sure you want to delete this schedule? This action cannot be undone.")) {
      return;
    }
    try {
      await deleteSchedule({ scheduleId });
    } catch (error: any) {
      alert(error.message || "Failed to delete schedule");
    }
  };

  const handleCancel = () => {
    setIsCreating(false);
    setEditingScheduleId(null);
  };

  const editingSchedule = editingScheduleId
    ? schedules?.find((s) => s._id === editingScheduleId)
    : null;

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b bg-card">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">Schedule Management</h1>
              <p className="text-muted-foreground mt-1">
                Manage route schedules and vehicle assignments
              </p>
            </div>
            <Button onClick={() => setIsCreating(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Create Schedule
            </Button>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 py-8">
        {/* Create/Edit Form */}
        {isCreating && (
          <div className="mb-6">
            <ScheduleForm
              onSubmit={handleSubmit}
              onCancel={handleCancel}
              defaultValues={editingSchedule ? {
                _id: editingSchedule._id,
                routeId: editingSchedule.routeId,
                departureTime: editingSchedule.departureTime,
                arrivalTime: editingSchedule.arrivalTime,
                totalSeats: editingSchedule.totalSeats,
                date: editingSchedule.date,
                vehicleId: editingSchedule.vehicleId,
                driverId: editingSchedule.driverId,
              } : undefined}
              routes={routes || []}
              vehicles={vehicles || []}
              isLoading={isLoading}
            />
          </div>
        )}

        {/* Date Filter */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Filter by Date</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <Input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="w-48"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Schedules List */}
        {filteredSchedules.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <Calendar className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground mb-4">No schedules found for this date</p>
              <Button onClick={() => setIsCreating(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Create Schedule
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {filteredSchedules.map((schedule) => (
              <Card key={schedule._id} className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-lg mb-2">
                        {getRouteName(schedule.routeId)}
                      </CardTitle>
                      <CardDescription>
                        {format(new Date(schedule.date), "MMM dd, yyyy")}
                      </CardDescription>
                    </div>
                    <div className="flex gap-2">
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => handleEdit(schedule._id)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button 
                        variant="destructive" 
                        size="sm"
                        onClick={() => handleDelete(schedule._id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-5 gap-4">
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <p className="text-sm text-muted-foreground">Departure</p>
                        <p className="font-semibold">{schedule.departureTime}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <p className="text-sm text-muted-foreground">Arrival</p>
                        <p className="font-semibold">{schedule.arrivalTime}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Bus className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <p className="text-sm text-muted-foreground">Seats</p>
                        <p className="font-semibold">
                          {schedule.availableSeats} / {schedule.totalSeats}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Car className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <p className="text-sm text-muted-foreground">Vehicle</p>
                        <p className="font-semibold">
                          {schedule.vehicleId 
                            ? getVehicleInfo(schedule.vehicleId)?.registrationNumber || "Unknown"
                            : "Not assigned"}
                        </p>
                      </div>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Status</p>
                      <span className={`px-2 py-1 rounded text-xs font-medium ${
                        schedule.isActive
                          ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                          : "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400"
                      }`}>
                        {schedule.isActive ? "Active" : "Inactive"}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function SchedulesPage() {
  return <SchedulesContent />;
}

