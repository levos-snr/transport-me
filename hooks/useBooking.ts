"use client";

import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useUser } from "@clerk/nextjs";
import type { Id } from "@/convex/_generated/dataModel";

export function useBooking(bookingId?: Id<"bookings">) {
  const { user } = useUser();
  const booking = useQuery(
    api.bookings.getById,
    bookingId ? { bookingId } : "skip"
  );
  const bookings = useQuery(
    api.bookings.getByUser,
    user ? { userId: user.id } : "skip"
  );
  const cancelBooking = useMutation(api.bookings.cancel);
  const updateStatus = useMutation(api.bookings.updateStatus);

  return {
    booking,
    bookings,
    cancelBooking,
    updateStatus,
    isLoading: booking === undefined || bookings === undefined,
  };
}

