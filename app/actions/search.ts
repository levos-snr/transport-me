"use server";

import { redirect } from "next/navigation";

export async function searchRoutesAction(formData: FormData) {
  const origin = formData.get("origin") as string;
  const destination = formData.get("destination") as string;
  const travelDate = formData.get("travelDate") as string | null;
  const passengers = formData.get("passengers") as string | null;

  const params = new URLSearchParams();
  if (origin) params.set("origin", origin);
  if (destination) params.set("destination", destination);
  if (travelDate) params.set("date", travelDate);
  if (passengers) params.set("passengers", passengers);

  redirect(`/routes?${params.toString()}`);
}

