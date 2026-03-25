import { v } from "convex/values";
import { mutation } from "../_generated/server";

// Helper to get current user from Clerk auth
async function getCurrentUser(ctx: any) {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return null;

    const user = await ctx.db
        .query("users")
        .withIndex("clerkId", (q: any) => q.eq("clerkId", identity.subject))
        .first();

    return user;
}

export const createReservation = mutation({
    args: {
        restaurantId: v.id("restaurants"),
        guestName: v.string(),
        guestPhone: v.string(),
        partySize: v.number(),
        time: v.string(),
    },
    handler: async (ctx, args) => {
        const user = await getCurrentUser(ctx);
        if (!user) {
            throw new Error("Unauthorized");
        }

        const reservationId = await ctx.db.insert("reservations", {
            restaurantId: args.restaurantId,
            userId: user._id,
            guestName: args.guestName,
            guestPhone: args.guestPhone,
            partySize: args.partySize,
            time: new Date(args.time).getTime(),
            status: "confirmed",
        });

        return reservationId;
    },
});

export const joinWaitlist = mutation({
    args: {
        restaurantId: v.id("restaurants"),
        guestName: v.string(),
        guestPhone: v.string(),
        partySize: v.number(),
    },
    handler: async (ctx, args) => {
        const user = await getCurrentUser(ctx);
        if (!user) {
            throw new Error("Unauthorized");
        }

        const timeJoined = Date.now();
        const entryId = await ctx.db.insert("waitlist", {
            restaurantId: args.restaurantId,
            userId: user._id,
            guestName: args.guestName,
            guestPhone: args.guestPhone,
            partySize: args.partySize,
            timeJoined,
            status: "waiting",
        });

        const waitingEntries = await ctx.db
            .query("waitlist")
            .withIndex("by_restaurant_status", (q: any) =>
                q.eq("restaurantId", args.restaurantId).eq("status", "waiting")
            )
            .filter((q: any) => q.lt(q.field("timeJoined"), timeJoined))
            .collect();

        const position = waitingEntries.length + 1;

        return { _id: entryId, position };
    },
});

export const cancelBooking = mutation({
    args: {
        id: v.string(),
        type: v.string(),
    },
    handler: async (ctx, args) => {
        const user = await getCurrentUser(ctx);
        if (!user) throw new Error("Unauthorized");

        if (args.type === "reservation") {
            const id = ctx.db.normalizeId("reservations", args.id);
            if (!id) throw new Error("Invalid ID");
            const existing = await ctx.db.get(id);
            if (!existing || existing.userId !== user._id) throw new Error("Not found or unauthorized");

            await ctx.db.patch(id, { status: "cancelled" });
        } else if (args.type === "waitlist") {
            const id = ctx.db.normalizeId("waitlist", args.id);
            if (!id) throw new Error("Invalid ID");
            const existing = await ctx.db.get(id);
            if (!existing || existing.userId !== user._id) throw new Error("Not found or unauthorized");

            await ctx.db.patch(id, { status: "cancelled" });
        } else {
            throw new Error("Invalid type");
        }

        return { success: true };
    },
});
