import { auth, currentUser } from "@clerk/nextjs/server";
import { ConvexHttpClient } from "convex/browser";
import { api } from "@/convex/_generated/api";

const convexClient = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL || "");

export async function getUserRole(): Promise<"user" | "staff" | "admin" | null> {
  const { userId } = await auth();
  if (!userId) return null;

  try {
    const user = await convexClient.query(api.users.getByClerkId, { clerkUserId: userId });
    return user?.role || "user";
  } catch {
    return "user";
  }
}

export async function requireAuth() {
  const { userId } = await auth();
  if (!userId) {
    throw new Error("Unauthorized");
  }
  return userId;
}

export async function requireRole(requiredRole: "staff" | "admin") {
  const role = await getUserRole();
  if (role !== requiredRole && role !== "admin") {
    throw new Error("Insufficient permissions");
  }
  return role;
}

