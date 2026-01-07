import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { clerkClient } from "@clerk/nextjs/server";
import { trackServerEvent } from "@/lib/posthog-server";

export async function POST(req: NextRequest) {
  try {
    const { userId } = await auth();
    
    if (!userId) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await req.json();
    const { email, fullName, role } = body;

    if (!email || !fullName || !role) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    if (role !== "staff" && role !== "admin") {
      return NextResponse.json(
        { error: "Invalid role" },
        { status: 400 }
      );
    }

    // Create invitation via Clerk
    const client = await clerkClient();
    const invitation = await client.invitations.createInvitation({
      emailAddress: email,
      publicMetadata: {
        fullName,
        role,
        invitedBy: userId,
      },
    });

    // Store invitation metadata in Convex (optional - can be handled via webhook)
    // For now, the role will be set when user signs up via webhook reading publicMetadata

    // Track server-side event
    await trackServerEvent(userId, "staff_invited", {
      invited_email: email,
      role,
      invitation_id: invitation.id,
    });

    return NextResponse.json({
      success: true,
      invitationId: invitation.id,
      message: `Invitation sent to ${email}`,
    });
  } catch (error: any) {
    console.error("Invitation error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to send invitation" },
      { status: 500 }
    );
  }
}

