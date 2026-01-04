"use client";

import { ConvexProvider, ConvexReactClient } from "convex/react";
import { convex } from "@/lib/convex";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Plus, Edit, Trash2, Car } from "lucide-react";
import { useState } from "react";
import { Header } from "@/components/layout/Header";
import type { Id } from "@/convex/_generated/dataModel";

function VehiclesContent() {
  const vehicles = useQuery(api.vehicles.getAll, {});
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<Id<"vehicles"> | null>(null);
  const [formData, setFormData] = useState({
    registrationNumber: "",
    vehicleType: "matatu" as "matatu" | "bus" | "van",
    capacity: "",
    model: "",
    year: "",
    amenities: [] as string[],
    lastServiceDate: "",
    nextServiceDate: "",
  });

  const createVehicle = useMutation(api.vehicles.create);
  const updateVehicle = useMutation(api.vehicles.update);
  const deleteVehicle = useMutation(api.vehicles.remove);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingId) {
        await updateVehicle({
          vehicleId: editingId,
          ...formData,
          capacity: parseInt(formData.capacity),
          year: parseInt(formData.year),
        });
      } else {
        await createVehicle({
          ...formData,
          capacity: parseInt(formData.capacity),
          year: parseInt(formData.year),
          images: [],
        });
      }
      setShowForm(false);
      setEditingId(null);
      setFormData({
        registrationNumber: "",
        vehicleType: "matatu",
        capacity: "",
        model: "",
        year: "",
        amenities: [],
        lastServiceDate: "",
        nextServiceDate: "",
      });
      alert("Vehicle saved successfully");
    } catch (error) {
      alert("Failed to save vehicle");
    }
  };

  const handleEdit = (vehicle: any) => {
    setEditingId(vehicle._id);
    setFormData({
      registrationNumber: vehicle.registrationNumber,
      vehicleType: vehicle.vehicleType,
      capacity: vehicle.capacity.toString(),
      model: vehicle.model,
      year: vehicle.year.toString(),
      amenities: vehicle.amenities,
      lastServiceDate: vehicle.lastServiceDate,
      nextServiceDate: vehicle.nextServiceDate,
    });
    setShowForm(true);
  };

  const handleDelete = async (id: Id<"vehicles">) => {
    if (!confirm("Are you sure you want to delete this vehicle?")) return;
    try {
      await deleteVehicle({ vehicleId: id });
      alert("Vehicle deleted successfully");
    } catch (error) {
      alert("Failed to delete vehicle");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header showAuth={false} />
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold">Vehicle Management</h1>
          <Button onClick={() => setShowForm(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Add Vehicle
          </Button>
        </div>

        {showForm && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>{editingId ? "Edit Vehicle" : "Add New Vehicle"}</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Registration Number *</label>
                    <Input
                      value={formData.registrationNumber}
                      onChange={(e) => setFormData({ ...formData, registrationNumber: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Vehicle Type *</label>
                    <Select
                      value={formData.vehicleType}
                      onChange={(e) => setFormData({ ...formData, vehicleType: e.target.value as any })}
                      required
                    >
                      <option value="matatu">Matatu</option>
                      <option value="bus">Bus</option>
                      <option value="van">Van</option>
                    </Select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Capacity *</label>
                    <Input
                      type="number"
                      value={formData.capacity}
                      onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Model *</label>
                    <Input
                      value={formData.model}
                      onChange={(e) => setFormData({ ...formData, model: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Year *</label>
                    <Input
                      type="number"
                      value={formData.year}
                      onChange={(e) => setFormData({ ...formData, year: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Last Service Date</label>
                    <Input
                      type="date"
                      value={formData.lastServiceDate}
                      onChange={(e) => setFormData({ ...formData, lastServiceDate: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Next Service Date</label>
                    <Input
                      type="date"
                      value={formData.nextServiceDate}
                      onChange={(e) => setFormData({ ...formData, nextServiceDate: e.target.value })}
                    />
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button type="submit">Save Vehicle</Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setShowForm(false);
                      setEditingId(null);
                    }}
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {vehicles?.map((vehicle) => (
            <Card key={vehicle._id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Car className="h-5 w-5 text-blue-600" />
                    <CardTitle className="text-lg">{vehicle.registrationNumber}</CardTitle>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleEdit(vehicle)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(vehicle._id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm">
                  <p><span className="font-medium">Type:</span> {vehicle.vehicleType}</p>
                  <p><span className="font-medium">Model:</span> {vehicle.model} ({vehicle.year})</p>
                  <p><span className="font-medium">Capacity:</span> {vehicle.capacity} seats</p>
                  <p>
                    <span className="font-medium">Status:</span>{" "}
                    <span className={`px-2 py-1 rounded text-xs ${
                      vehicle.status === "active"
                        ? "bg-green-100 text-green-800"
                        : vehicle.status === "maintenance"
                        ? "bg-yellow-100 text-yellow-800"
                        : "bg-gray-100 text-gray-800"
                    }`}>
                      {vehicle.status}
                    </span>
                  </p>
                  {vehicle.amenities.length > 0 && (
                    <div>
                      <span className="font-medium">Amenities:</span>{" "}
                      {vehicle.amenities.join(", ")}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function VehiclesPage() {
  return (
    <ConvexProvider client={convex}>
      <VehiclesContent />
    </ConvexProvider>
  );
}

