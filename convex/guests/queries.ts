import { query } from "../_generated/server";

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

export const getMyBookings = query({
    args: {},
    handler: async (ctx) => {
        const user = await getCurrentUser(ctx);
        if (!user) {
            throw new Error("Unauthorized");
        }

        const reservations = await ctx.db
            .query("reservations")
            .withIndex("by_user", (q: any) => q.eq("userId", user._id))
            .filter((q: any) =>
                q.or(
                    q.eq(q.field("status"), "confirmed"),
                    q.eq(q.field("status"), "pending")
                )
            )
            .collect();

        const now = Date.now();
        const activeReservations = reservations.filter((r: any) => r.time >= now);

        const reservationsWithDetails = await Promise.all(
            activeReservations.map(async (r) => {
                const restaurant = await ctx.db.get(r.restaurantId);
                return { ...r, restaurantName: restaurant?.name };
            })
        );

        const waitlist = await ctx.db
            .query("waitlist")
            .withIndex("by_user", (q: any) => q.eq("userId", user._id))
            .filter((q: any) =>
                q.or(
                    q.eq(q.field("status"), "waiting"),
                    q.eq(q.field("status"), "notified")
                )
            )
            .collect();

        const waitlistWithDetails = await Promise.all(
            waitlist.map(async (w) => {
                const restaurant = await ctx.db.get(w.restaurantId);
                return { ...w, restaurantName: restaurant?.name };
            })
        );

        return {
            reservations: reservationsWithDetails,
            waitlist: waitlistWithDetails,
        };
    },
});
