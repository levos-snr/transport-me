"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { User, Phone, X, Plus } from "lucide-react";
import { MAX_SEATS_PER_BOOKING } from "@/lib/constants";

interface Passenger {
  name: string;
  phone: string;
  idNumber?: string;
}

interface MultiPassengerFormProps {
  numberOfSeats: number;
  onSubmit: (passengers: Passenger[], primaryContact: { name: string; email: string; phone: string }) => void;
  isLoading?: boolean;
}

export function MultiPassengerForm({ numberOfSeats, onSubmit, isLoading }: MultiPassengerFormProps) {
  const [passengers, setPassengers] = useState<Passenger[]>(
    Array.from({ length: numberOfSeats }, () => ({ name: "", phone: "" }))
  );
  const [primaryContact, setPrimaryContact] = useState({
    name: "",
    email: "",
    phone: "",
  });

  const updatePassenger = (index: number, field: keyof Passenger, value: string) => {
    const updated = [...passengers];
    updated[index] = { ...updated[index], [field]: value };
    setPassengers(updated);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate all passengers have name and phone
    if (passengers.some((p) => !p.name || !p.phone)) {
      alert("Please fill in all passenger details");
      return;
    }
    
    if (!primaryContact.name || !primaryContact.email || !primaryContact.phone) {
      alert("Please fill in primary contact details");
      return;
    }
    
    onSubmit(passengers, primaryContact);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Passenger Details ({numberOfSeats} {numberOfSeats === 1 ? "Passenger" : "Passengers"})</CardTitle>
        <CardDescription>
          Enter details for all passengers. The first passenger will be the primary contact.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Primary Contact */}
          <div className="border-b pb-4">
            <h3 className="font-semibold mb-4">Primary Contact</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Full Name *</label>
                <Input
                  value={primaryContact.name}
                  onChange={(e) => setPrimaryContact({ ...primaryContact, name: e.target.value })}
                  placeholder="John Doe"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Email Address *</label>
                <Input
                  type="email"
                  value={primaryContact.email}
                  onChange={(e) => setPrimaryContact({ ...primaryContact, email: e.target.value })}
                  placeholder="john@example.com"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Phone Number *</label>
                <Input
                  value={primaryContact.phone}
                  onChange={(e) => setPrimaryContact({ ...primaryContact, phone: e.target.value })}
                  placeholder="+254 712 345 678"
                  required
                />
              </div>
            </div>
          </div>

          {/* Passengers */}
          <div>
            <h3 className="font-semibold mb-4">Passenger Information</h3>
            <div className="space-y-4">
              {passengers.map((passenger, index) => (
                <div key={index} className="border rounded-lg p-4 space-y-3">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium">Passenger {index + 1}</span>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Full Name *</label>
                    <Input
                      value={passenger.name}
                      onChange={(e) => updatePassenger(index, "name", e.target.value)}
                      placeholder="Passenger name"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Phone Number *</label>
                    <Input
                      value={passenger.phone}
                      onChange={(e) => updatePassenger(index, "phone", e.target.value)}
                      placeholder="+254 712 345 678"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">ID Number (Optional)</label>
                    <Input
                      value={passenger.idNumber || ""}
                      onChange={(e) => updatePassenger(index, "idNumber", e.target.value)}
                      placeholder="National ID"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? "Processing..." : "Continue to Payment"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

