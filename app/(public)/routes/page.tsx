"use client";
import { ConvexProvider, ConvexReactClient } from "convex/react";
import { convex } from "@/lib/convex";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { RouteCard } from "@/components/routes/RouteCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { Search } from "lucide-react";
import Link from "next/link";

function RoutePageContent() {
  const routes = useQuery(api.routes.getActive);
  const [searchOrigin, setSearchOrigin] = useState("");
  const [searchDestination, setSearchDestination] = useState("");

  const filteredRoute = routes?.filter((route) => {
    const matchesOrigin = !searchOrigin || 
      route.origin.toLowerCase().includes(searchOrigin.toLowerCase());
    const matchesDestination = !searchDestination || 
      route.destination.toLowerCase().includes(searchDestination.toLowerCase());
    return matchesOrigin && matchesDestination;
  });

  if (routes === undefined) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading routes...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="border-b border-border bg-card sticky top-0 z-50 backdrop-blur-sm bg-opacity-95">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2">
              <span className="text-xl font-bold text-foreground">Kitui Travellers</span>
            </Link>
            <div className="flex items-center gap-2 sm:gap-4">
              <Link href="/">
                <Button variant="ghost" className="hidden sm:inline-flex">Home</Button>
              </Link>
              <Link href="/sign-in">
                <Button variant="outline">Sign In</Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold mb-4 text-foreground">Available Route</h1>
          <p className="text-muted-foreground mb-6">
            Select your origin and destination to find available routes
          </p>
          
          {/* Search Filters */}
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="flex-1">
              <Input
                placeholder="Search by origin..."
                value={searchOrigin}
                onChange={(e) => setSearchOrigin(e.target.value)}
                className="w-full"
              />
            </div>
            <div className="flex-1">
              <Input
                placeholder="Search by destination..."
                value={searchDestination}
                onChange={(e) => setSearchDestination(e.target.value)}
                className="w-full"
              />
            </div>
            <Button className="w-full sm:w-auto">
              <Search className="h-4 w-4 mr-2" />
              Search
            </Button>
          </div>
        </div>

        {/* Route Grid */}
        {filteredRoute && filteredRoute.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredRoute.map((route) => (
              <RouteCard key={route._id} route={route} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <p className="text-muted-foreground text-lg">
              {!routes || routes.length === 0
                ? "No routes available at the moment."
                : "No routes match your search criteria."}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default function RoutePage() {
  return (
    <ConvexProvider client={convex}>
      <RoutePageContent />
    </ConvexProvider>
  );
}
