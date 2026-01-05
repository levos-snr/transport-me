"use client";

import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { RouteForm } from "@/components/dashboard/RouteForm";
import { RouteCard } from "@/components/routes/RouteCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, Edit, Trash2, Power } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import type { RouteFormData } from "@/lib/validations";
import type { Id } from "@/convex/_generated/dataModel";

function ManageRouteContent() {
  const routes = useQuery(api.routes.getAll, {});
  const createRoute = useMutation(api.routes.create);
  const updateRoute = useMutation(api.routes.update);
  const deleteRoute = useMutation(api.routes.remove);
  const [showForm, setShowForm] = useState(false);
  const [editingRouteId, setEditingRouteId] = useState<Id<"routes"> | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (data: RouteFormData) => {
    setIsLoading(true);
    try {
      if (editingRouteId) {
        await updateRoute({
          routeId: editingRouteId,
          ...data,
        });
        setEditingRouteId(null);
      } else {
        await createRoute(data);
      }
      setShowForm(false);
      alert("Route saved successfully");
    } catch (error) {
      alert("Failed to save route");
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = (routeId: Id<"routes">) => {
    setEditingRouteId(routeId);
    setShowForm(true);
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingRouteId(null);
  };

  const handleDelete = async (routeId: Id<"routes">) => {
    if (!confirm("Are you sure you want to delete this route? This action cannot be undone.")) {
      return;
    }
    try {
      await deleteRoute({ routeId });
      alert("Route deleted successfully");
    } catch (error: any) {
      alert(error.message || "Failed to delete route");
    }
  };

  const handleToggleStatus = async (routeId: Id<"routes">, currentStatus: boolean) => {
    try {
      await updateRoute({
        routeId,
        isActive: !currentStatus,
      });
    } catch (error: any) {
      alert(error.message || "Failed to update route status");
    }
  };

  const editingRoute = editingRouteId
    ? routes?.find((r) => r._id === editingRouteId)
    : null;

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b bg-card">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">Route Management</h1>
              <p className="text-muted-foreground mt-1">
                Create and manage routes
              </p>
            </div>
            {!showForm && (
              <Button onClick={() => setShowForm(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Add Route
              </Button>
            )}
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 py-8">
        {showForm && (
          <div className="mb-8">
            <RouteForm
              onSubmit={handleSubmit}
              defaultValues={editingRoute || undefined}
              isLoading={isLoading}
            />
            <div className="mt-4 flex gap-2">
              <Button onClick={handleCancel} variant="outline">
                Cancel
              </Button>
            </div>
          </div>
        )}

        <div>
          <h2 className="text-2xl font-semibold mb-4">All Route</h2>
          {routes === undefined ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
              <p className="mt-4 text-gray-600">Loading routes...</p>
            </div>
          ) : routes.length === 0 ? (
            <Card>
              <CardContent className="py-8 text-center text-gray-500">
                No routes available. Create your first route!
              </CardContent>
            </Card>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {routes.map((route) => (
                <div key={route._id} className="relative">
                  <RouteCard route={route} />
                  <div className="absolute top-2 right-2 flex gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleToggleStatus(route._id, route.isActive)}
                      className="bg-white shadow"
                      title={route.isActive ? "Deactivate" : "Activate"}
                    >
                      <Power className={`h-4 w-4 ${route.isActive ? "text-green-600" : "text-gray-400"}`} />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleEdit(route._id)}
                      className="bg-white shadow"
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(route._id)}
                      className="bg-white shadow text-destructive hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="absolute top-2 left-2">
                    <span className={`px-2 py-1 rounded text-xs font-medium ${
                      route.isActive
                        ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                        : "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400"
                    }`}>
                      {route.isActive ? "Active" : "Inactive"}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ManageRoutePage() {
  return <ManageRouteContent />;
}

