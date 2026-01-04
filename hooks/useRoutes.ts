"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";

export function useRoutes(filters?: {
  origin?: string;
  destination?: string;
  vehicleType?: string;
}) {
  const routes = useQuery(api.routes.getAll, {});

  const filteredRoutes = routes?.filter((route) => {
    if (filters?.origin && !route.origin.toLowerCase().includes(filters.origin.toLowerCase())) {
      return false;
    }
    if (filters?.destination && !route.destination.toLowerCase().includes(filters.destination.toLowerCase())) {
      return false;
    }
    if (filters?.vehicleType && route.vehicleType !== filters.vehicleType) {
      return false;
    }
    return true;
  });

  return {
    routes: filteredRoutes || [],
    allRoutes: routes || [],
    isLoading: routes === undefined,
  };
}

export function useRoute(routeId: Id<"routes">) {
  const route = useQuery(api.routes.getById, { routeId });
  const schedules = useQuery(api.schedules.getByRoute, { routeId });
  const reviews = useQuery(api.reviews.getByRoute, { routeId });

  return {
    route,
    schedules,
    reviews,
    isLoading: route === undefined || schedules === undefined,
  };
}

