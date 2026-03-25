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

// ===== QUERIES =====

export const listTables = query({
    args: { restaurantId: v.id("restaurants") },
    handler: async (ctx, args) => {
        const user = await getCurrentUser(ctx);
        if (!user) throw new Error("Unauthorized");

        const tables = await ctx.db
            .query("tables")
            .withIndex("by_restaurant", (q) => q.eq("restaurantId", args.restaurantId))
            .order("asc")
            .take(100);

        return tables;
    },
});

export const getTable = query({
    args: { id: v.id("tables") },
    handler: async (ctx, args) => {
        return await ctx.db.get(args.id);
    },
});

export const getTablesByStatus = query({
    args: { 
        restaurantId: v.id("restaurants"),
        status: v.optional(v.union(
            v.literal("available"),
            v.literal("occupied"),
            v.literal("reserved"),
            v.literal("cleaning")
        )),
    },
    handler: async (ctx, args) => {
        const user = await getCurrentUser(ctx);
        if (!user) throw new Error("Unauthorized");

        let query = ctx.db
            .query("tables")
            .withIndex("by_restaurant", (q) => q.eq("restaurantId", args.restaurantId));

        if (args.status) {
            query = query.filter((q) => q.eq(q.field("status"), args.status));
        }

        const tables = await query.order("asc").take(100);
        return tables;
    },
});

export const getTableWithSession = query({
    args: { tableId: v.id("tables") },
    handler: async (ctx, args) => {
        const user = await getCurrentUser(ctx);
        if (!user) throw new Error("Unauthorized");

        const table = await ctx.db.get(args.tableId);
        if (!table) throw new Error("Table not found");

        const activeSession = await ctx.db
            .query("customerSessions")
            .withIndex("by_restaurant_table", (q) => 
                q.eq("restaurantId", table.restaurantId).eq("tableId", args.tableId)
            )
            .filter((q) => q.eq(q.field("status"), "active"))
            .first();

        let sessionOrders: any[] = [];
        if (activeSession) {
            sessionOrders = await ctx.db
                .query("orders")
                .withIndex("by_session", (q) => q.eq("sessionId", activeSession._id))
                .collect();
        }

        return {
            table,
            session: activeSession,
            orders: sessionOrders,
        };
    },
});

// ===== MUTATIONS =====

export const createTable = mutation({
    args: {
        restaurantId: v.id("restaurants"),
        number: v.string(),
        capacity: v.number(),
        section: v.optional(v.string()),
        isOutdoor: v.optional(v.boolean()),
    },
    handler: async (ctx, args) => {
        const user = await getCurrentUser(ctx);
        if (!user) throw new Error("Unauthorized");

        // Generate QR code data
        const qrCodeData = `table:${args.restaurantId}:${Date.now()}:${Math.random().toString(36).substr(2, 9)}`;

        const tableId = await ctx.db.insert("tables", {
            restaurantId: args.restaurantId,
            number: args.number,
            capacity: args.capacity,
            section: args.section,
            isOutdoor: args.isOutdoor ?? false,
            status: "available",
            qrCode: qrCodeData,
        });

        return { tableId, qrCode: qrCodeData };
    },
});

export const updateTable = mutation({
    args: {
        id: v.id("tables"),
        number: v.optional(v.string()),
        capacity: v.optional(v.number()),
        section: v.optional(v.string()),
        isOutdoor: v.optional(v.boolean()),
    },
    handler: async (ctx, args) => {
        const user = await getCurrentUser(ctx);
        if (!user) throw new Error("Unauthorized");

        const { id, ...updates } = args;
        await ctx.db.patch(id, updates);

        return { success: true };
    },
});

export const updateTableStatus = mutation({
    args: {
        id: v.id("tables"),
        status: v.union(
            v.literal("available"),
            v.literal("occupied"),
            v.literal("reserved"),
            v.literal("cleaning")
        ),
    },
    handler: async (ctx, args) => {
        const user = await getCurrentUser(ctx);
        if (!user) throw new Error("Unauthorized");

        await ctx.db.patch(args.id, { status: args.status });
        return { success: true };
    },
});

export const regenerateQRCode = mutation({
    args: { id: v.id("tables") },
    handler: async (ctx, args) => {
        const user = await getCurrentUser(ctx);
        if (!user) throw new Error("Unauthorized");

        const table = await ctx.db.get(args.id);
        if (!table) throw new Error("Table not found");

        const newQRCode = `table:${table.restaurantId}:${Date.now()}:${Math.random().toString(36).substr(2, 9)}`;
        
        await ctx.db.patch(args.id, { qrCode: newQRCode });

        return { qrCode: newQRCode };
    },
});

export const deleteTable = mutation({
    args: { id: v.id("tables") },
    handler: async (ctx, args) => {
        const user = await getCurrentUser(ctx);
        if (!user) throw new Error("Unauthorized");

        await ctx.db.delete(args.id);
        return { success: true };
    },
});

export const createMultipleTables = mutation({
    args: {
        restaurantId: v.id("restaurants"),
        startNumber: v.number(),
        count: v.number(),
        capacity: v.number(),
        section: v.optional(v.string()),
    },
    handler: async (ctx, args) => {
        const user = await getCurrentUser(ctx);
        if (!user) throw new Error("Unauthorized");

        const tableIds = [];

        for (let i = 0; i < args.count; i++) {
            const tableNumber = args.startNumber + i;
            const qrCode = `table:${args.restaurantId}:${Date.now()}:${Math.random().toString(36).substr(2, 9)}`;

            const tableId = await ctx.db.insert("tables", {
                restaurantId: args.restaurantId,
                number: tableNumber.toString(),
                capacity: args.capacity,
                section: args.section,
                status: "available",
                qrCode,
            });

            tableIds.push({ tableId, number: tableNumber, qrCode });
        }

        return tableIds;
    },
});
