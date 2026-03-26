import { httpRouter } from "convex/server";
import { httpAction } from "./_generated/server";
import { internal } from "./_generated/api";
import { Webhook } from "svix";

const http = httpRouter();

http.route({
  path: "/clerk",
  method: "POST",
  handler: httpAction(async (ctx, request) => {
    const payloadString = await request.text();
    const headerPayload = request.headers;

    const svix_id = headerPayload.get("svix-id");
    const svix_timestamp = headerPayload.get("svix-timestamp");
    const svix_signature = headerPayload.get("svix-signature");

    if (!svix_id || !svix_timestamp || !svix_signature) {
      return new Response("Error occurred -- no svix headers", {
        status: 400,
      });
    }

    const webhookSecret = process.env.CLERK_WEBHOOK_SECRET;
    if (!webhookSecret) {
      console.warn("CLERK_WEBHOOK_SECRET is not configured");
      return new Response("No webhook secret configured", {
        status: 400,
      });
    }

    const wh = new Webhook(webhookSecret);
    let evt: any;

    try {
      evt = wh.verify(payloadString, {
        "svix-id": svix_id,
        "svix-timestamp": svix_timestamp,
        "svix-signature": svix_signature,
      });
    } catch (err: any) {
      console.error("Error verifying webhook:", err.message);
      return new Response("Error occurred", {
        status: 400,
      });
    }

    const eventType = evt.type;

    if (eventType === "user.created" || eventType === "user.updated") {
      const emailObj = evt.data.email_addresses?.[0];
      const email = emailObj?.email_address;
      
      const phoneObj = evt.data.phone_numbers?.[0];
      const phone = phoneObj?.phone_number;

      const firstName = evt.data.first_name || "";
      const lastName = evt.data.last_name || "";
      const name = `${firstName} ${lastName}`.trim();

      await ctx.runMutation(internal.user.processClerkWebhook, {
        clerkId: evt.data.id,
        email: email || "",
        name: name || undefined,
        phone: phone || undefined,
        image: evt.data.image_url || undefined,
      });
    } else if (eventType === "user.deleted") {
      await ctx.runMutation(internal.user.deleteUserFromWebhook, {
        clerkId: evt.data.id,
      });
    }

    return new Response("", { status: 200 });
  }),
});

export default http;
