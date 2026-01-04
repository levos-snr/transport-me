"use client";

import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { ConvexProvider, ConvexReactClient } from "convex/react";
import { convex } from "@/lib/convex";
import { RouteForm } from "@/components/dashboard/RouteForm";
import { RouteCard } from "@/components/routes/RouteCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Plus, Edit, Trash2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import type { RouteFormData } from "@/lib/validations";
import type { Id } from "@/convex/_generated/dataModel";

function ManageRoutesContent() {
  const routes = useQuery(api.routes.getAll, {});
  const createRoute = useMutation(api.routes.create);
  const updateRoute = useMutation(api.routes.update);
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

  const editingRoute = editingRouteId
    ? routes?.find((r) => r._id === editingRouteId)
    : null;

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="border-b bg-white">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/staff">
                <Button variant="ghost" size="sm">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Dashboard
                </Button>
              </Link>
              <h1 className="text-xl font-bold">Manage Routes</h1>
            </div>
            {!showForm && (
              <Button onClick={() => setShowForm(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Add Route
              </Button>
            )}
          </div>
        </div>
      </nav>

      <div className="container mx-auto px-4 py-8">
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
          <h2 className="text-2xl font-semibold mb-4">All Routes</h2>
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
                      onClick={() => handleEdit(route._id)}
                      className="bg-white shadow"
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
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

export default function ManageRoutesPage() {
  return (
    <ConvexProvider client={convex}>
      <ManageRoutesContent />
    </ConvexProvider>
  );
}

