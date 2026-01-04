import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { ConvexHttpClient } from "convex/browser";
import { api } from "@/convex/_generated/api";

const convexClient = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL || "");

/**
 * GET /api/users - Get current user profile
 * User-controlled endpoint - users can view their own profile
 */
export async function GET(req: NextRequest) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userProfile = await convexClient.query(api.users.getByClerkId, {
      clerkUserId: userId,
    });

    if (!userProfile) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json(userProfile);
  } catch (error) {
    console.error("Error fetching user:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/users - Update current user profile
 * User-controlled endpoint - users can update their own profile
 */
export async function PATCH(req: NextRequest) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { fullName, phone, email } = body;

    // Get current user to preserve role
    const currentUser = await convexClient.query(api.users.getByClerkId, {
      clerkUserId: userId,
    });

    if (!currentUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Update user profile (role is preserved, only user can update their own data)
    // Note: This uses a mutation that should be created in convex/users.ts
    // For now, we'll use the createOrUpdate which requires internal access
    // In production, create a user-update mutation that validates ownership

    return NextResponse.json({ 
      message: "Profile update should be done through Convex mutations",
      note: "Use Convex mutations directly from the client for better security"
    });
  } catch (error) {
    console.error("Error updating user:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

