import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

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

export const list = query({
    args: {},
    handler: async (ctx) => {
        const user = await getCurrentUser(ctx);

        // If merchant, show only their restaurants
        if (user && user.role === "merchant") {
            return await ctx.db
                .query("restaurants")
                .withIndex("by_owner", (q: any) => q.eq("ownerId", user._id))
                .collect();
        }

        // Customers see all (or limit logic as needed)
        return await ctx.db.query("restaurants").collect();
    },
});

export const create = mutation({
    args: {
        name: v.string(),
        category: v.string(),
        location: v.string(),
        description: v.optional(v.string()),
    },
    handler: async (ctx, args) => {
        const user = await getCurrentUser(ctx);
        if (!user) throw new Error("Unauthorized");

        const restaurantId = await ctx.db.insert("restaurants", {
            name: args.name,
            category: args.category,
            location: args.location,
            description: args.description,
            ownerId: user._id,
            isVerified: false,
            waitlistActive: false,
            slug: args.name.toLowerCase().replace(/ /g, '-') + '-' + Math.floor(Math.random() * 1000)
        });

        // Also create/update merchant profile
        const existingMerchant = await ctx.db
            .query("merchants")
            .withIndex("by_user", (q: any) => q.eq("userId", user._id))
            .first();

        if (!existingMerchant) {
            await ctx.db.insert("merchants", {
                userId: user._id,
                businessName: args.name,
                status: "pending",
                updatedAt: Date.now(),
            });
        }

        await ctx.db.patch(user._id, { role: "merchant" });

        return { success: true, restaurantId };
    },
});

export const get = query({
    args: { id: v.id("restaurants") },
    handler: async (ctx, args) => {
        const restaurant = await ctx.db.get(args.id);
        if (!restaurant) throw new Error("Restaurant not found");
        return restaurant;
    },
});

export const getDashboard = query({
    args: { restaurantId: v.id("restaurants") },
    handler: async (ctx, args) => {
        const restaurant = await ctx.db.get(args.restaurantId);
        if (!restaurant) throw new Error("Not found");

        // Optional: Check ownership if protected
        // const user = await authComponent.getAuthUser(ctx);
        // if (!user || user.id !== restaurant.ownerId) ...

        // For now keeping open as per tRPC publicProcedure, but usually dashboards are private.
        // tRPC had publicProcedure, but logically it should be protected.
        // Let's keep it public for read safety, or add auth check if needed.

        // Get today's start
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const todayTime = today.getTime();

        const reservations = await ctx.db
            .query("reservations")
            .withIndex("by_restaurant_time", (q) => q.eq("restaurantId", args.restaurantId).gte("time", todayTime))
            .collect();

        // Filter status in memory if index doesn't support complex OR
        const activeReservations = reservations.filter(r =>
            ["pending", "confirmed", "checked_in"].includes(r.status)
        );

        const waitlist = await ctx.db
            .query("waitlist")
            .withIndex("by_restaurant_status", (q) => q.eq("restaurantId", args.restaurantId))
            .collect();

        // Filter active waitlist
        const activeWaitlist = waitlist.filter(w =>
            ["waiting", "notified"].includes(w.status)
        ).sort((a, b) => a.timeJoined - b.timeJoined);

        // Stats
        const tables = await ctx.db
            .query("tables")
            .withIndex("by_restaurant", (q) => q.eq("restaurantId", args.restaurantId))
            .collect();

        const totalTables = tables.length;
        const occupied = tables.filter((t: any) => t.status === 'occupied').length;
        const reserved = tables.filter((t: any) => t.status === 'reserved').length;
        const available = totalTables - occupied - reserved;

        return {
            restaurant,
            reservations: activeReservations,
            waitlist: activeWaitlist,
            stats: {
                totalTables,
                occupied,
                reserved,
                available
            }
        };
    },
});

export const updateTableStatus = mutation({
    args: {
        tableId: v.id("tables"),
        status: v.union(
            v.literal("available"),
            v.literal("occupied"),
            v.literal("reserved"),
            v.literal("cleaning")
        ),
    },
    handler: async (ctx, args) => {
        const table = await ctx.db.get(args.tableId);
        if (!table) throw new Error("Table not found");

        await ctx.db.patch(args.tableId, { status: args.status });
        return { success: true };
    },
});

export const updateWaitlistStatus = mutation({
    args: {
        waitlistId: v.id("waitlist"),
        status: v.union(
            v.literal("notified"),
            v.literal("seated"),
            v.literal("cancelled"),
            v.literal("no_show")
        ),
    },
    handler: async (ctx, args) => {
        await ctx.db.patch(args.waitlistId, { status: args.status });
        return { success: true };
    },
});
