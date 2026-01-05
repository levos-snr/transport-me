import { httpRouter } from "convex/server";
import { httpAction } from "./_generated/server";
import { Webhook } from "svix";
import { internal } from "./_generated/api";

const http = httpRouter();

// Validate Clerk webhook request
async function validateRequest(request: Request) {
  const WEBHOOK_SECRET = process.env.CLERK_WEBHOOK_SECRET;

  if (!WEBHOOK_SECRET) {
    console.error("CLERK_WEBHOOK_SECRET not configured");
    return null;
  }

  // Get the headers
  const svix_id = request.headers.get("svix-id");
  const svix_timestamp = request.headers.get("svix-timestamp");
  const svix_signature = request.headers.get("svix-signature");

  // If there are no headers, error out
  if (!svix_id || !svix_timestamp || !svix_signature) {
    console.error("Missing svix headers");
    return null;
  }

  // Get the body
  const payload = await request.text();

  // Create a new Svix instance with your secret.
  const wh = new Webhook(WEBHOOK_SECRET);

  // Verify the payload with the headers
  try {
    const evt = wh.verify(payload, {
      "svix-id": svix_id,
      "svix-timestamp": svix_timestamp,
      "svix-signature": svix_signature,
    }) as { type: string; data: any };
    return evt;
  } catch (err) {
    console.error("Error verifying webhook:", err);
    return null;
  }
}

// Clerk webhook handler
const handleClerkWebhook = httpAction(async (ctx, request) => {
  const event = await validateRequest(request);
  
  if (!event) {
    return new Response("Error occurred", { status: 400 });
  }

  const eventType = event.type;
  const eventData = event.data;

  try {
    switch (eventType) {
      case "user.created":
      case "user.updated": {
        const { id, email_addresses, first_name, last_name, phone_numbers, image_url, public_metadata } = eventData;
        
        // Get role from invitation metadata or default to user
        const role = public_metadata?.role || "user";
        
        await ctx.runMutation(internal.users.createOrUpdate, {
          clerkUserId: id,
          fullName: public_metadata?.fullName || `${first_name || ""} ${last_name || ""}`.trim() || "User",
          email: email_addresses?.[0]?.email_address || "",
          phone: phone_numbers?.[0]?.phone_number || "",
          imageUrl: image_url || "",
          role: role === "staff" || role === "admin" ? role : "user",
        });
        break;
      }
      
      case "user.deleted": {
        const id = eventData.id;
        if (id) {
          await ctx.runMutation(internal.users.deleteByClerkId, {
            clerkUserId: id,
          });
        }
        break;
      }
      
      default: {
        console.log("Ignored Clerk webhook event:", eventType);
      }
    }

    return new Response(null, { status: 200 });
  } catch (error) {
    console.error("Error processing webhook:", error);
    return new Response("Internal server error", { status: 500 });
  }
});

// Define the webhook route
http.route({
  path: "/clerk-webhook",
  method: "POST",
  handler: handleClerkWebhook,
});

export default http;

