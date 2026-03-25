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

// ===== CUSTOMER QUERIES (Public access) =====

export const getRestaurantBySlug = query({
    args: { slug: v.string() },
    handler: async (ctx, args) => {
        const restaurant = await ctx.db
            .query("restaurants")
            .withIndex("by_slug", (q) => q.eq("slug", args.slug))
            .first();

        if (!restaurant) throw new Error("Restaurant not found");
        
        return restaurant;
    },
});

export const getMenu = query({
    args: { restaurantId: v.id("restaurants") },
    handler: async (ctx, args) => {
        const categories = await ctx.db
            .query("categories")
            .withIndex("by_restaurant_active", (q) => 
                q.eq("restaurantId", args.restaurantId).eq("isActive", true)
            )
            .order("asc")
            .take(50);

        const products = await ctx.db
            .query("products")
            .withIndex("by_restaurant_active", (q) => 
                q.eq("restaurantId", args.restaurantId).eq("isActive", true)
            )
            .filter((q) => q.eq(q.field("isAvailable"), true))
            .take(200);

        return {
            categories,
            products,
        };
    },
});

export const getTableByQR = query({
    args: { qrCode: v.string() },
    handler: async (ctx, args) => {
        const table = await ctx.db
            .query("tables")
            .withIndex("by_qr_code", (q) => q.eq("qrCode", args.qrCode))
            .first();

        if (!table) throw new Error("Table not found");

        const restaurant = await ctx.db.get(table.restaurantId);
        if (!restaurant) throw new Error("Restaurant not found");

        return { table, restaurant };
    },
});

export const getSession = query({
    args: { sessionId: v.id("customerSessions") },
    handler: async (ctx, args) => {
        const session = await ctx.db.get(args.sessionId);
        if (!session) throw new Error("Session not found");

        const orders = await ctx.db
            .query("orders")
            .withIndex("by_session", (q) => q.eq("sessionId", args.sessionId))
            .collect();

        return { session, orders };
    },
});

// ===== MERCHANT QUERIES =====

export const listOrders = query({
    args: { 
        restaurantId: v.id("restaurants"),
        status: v.optional(v.union(
            v.literal("pending"),
            v.literal("confirmed"),
            v.literal("preparing"),
            v.literal("ready"),
            v.literal("served"),
            v.literal("completed"),
            v.literal("cancelled"),
            v.literal("refunded")
        )),
        limit: v.optional(v.number()),
    },
    handler: async (ctx, args) => {
        const user = await getCurrentUser(ctx);
        if (!user) throw new Error("Unauthorized");

        const orders = await ctx.db
            .query("orders")
            .withIndex("by_restaurant", (q) => q.eq("restaurantId", args.restaurantId))
            .filter((q) => args.status ? q.eq(q.field("status"), args.status) : true)
            .order("desc")
            .take(args.limit ?? 100);

        return orders;
    },
});

export const getOrder = query({
    args: { orderId: v.id("orders") },
    handler: async (ctx, args) => {
        const user = await getCurrentUser(ctx);
        if (!user) throw new Error("Unauthorized");
        
        const order = await ctx.db.get(args.orderId);
        if (!order) throw new Error("Order not found");

        const items = await ctx.db
            .query("orderItems")
            .withIndex("by_order", (q) => q.eq("orderId", args.orderId))
            .collect();

        // Get product details for each item
        const itemsWithProducts = await Promise.all(
            items.map(async (item) => {
                const product = await ctx.db.get(item.productId);
                return { ...item, product };
            })
        );

        return { ...order, items: itemsWithProducts };
    },
});

export const getActiveOrders = query({
    args: { restaurantId: v.id("restaurants") },
    handler: async (ctx, args) => {
        const user = await getCurrentUser(ctx);
        if (!user) throw new Error("Unauthorized");

        const orders = await ctx.db
            .query("orders")
            .withIndex("by_restaurant_status", (q) => 
                q.eq("restaurantId", args.restaurantId)
            )
            .filter((q) => 
                q.or(
                    q.eq(q.field("status"), "pending"),
                    q.eq(q.field("status"), "confirmed"),
                    q.eq(q.field("status"), "preparing"),
                    q.eq(q.field("status"), "ready")
                )
            )
            .order("desc")
            .take(50);

        return orders;
    },
});

export const getTodayOrders = query({
    args: { restaurantId: v.id("restaurants") },
    handler: async (ctx, args) => {
        const user = await getCurrentUser(ctx);
        if (!user) throw new Error("Unauthorized");

        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const todayTimestamp = today.getTime();

        const orders = await ctx.db
            .query("orders")
            .withIndex("by_restaurant_created", (q) => 
                q.eq("restaurantId", args.restaurantId).gte("createdAt", todayTimestamp)
            )
            .order("desc")
            .take(100);

        return orders;
    },
});

// ===== CUSTOMER MUTATIONS =====

export const createSession = mutation({
    args: {
        restaurantId: v.id("restaurants"),
        tableId: v.optional(v.id("tables")),
        sessionType: v.union(
            v.literal("table"),
            v.literal("walkin"),
            v.literal("drivethrough")
        ),
        guestName: v.optional(v.string()),
        guestPhone: v.optional(v.string()),
        guestCount: v.optional(v.number()),
        deviceId: v.optional(v.string()),
    },
    handler: async (ctx, args) => {
        const sessionId = await ctx.db.insert("customerSessions", {
            restaurantId: args.restaurantId,
            tableId: args.tableId,
            sessionType: args.sessionType,
            guestName: args.guestName,
            guestPhone: args.guestPhone,
            guestCount: args.guestCount,
            status: "active",
            startedAt: Date.now(),
            deviceId: args.deviceId,
        });

        // Update table status if table order
        if (args.tableId) {
            await ctx.db.patch(args.tableId, { status: "occupied" });
        }

        return sessionId;
    },
});

export const createOrder = mutation({
    args: {
        restaurantId: v.id("restaurants"),
        sessionId: v.optional(v.id("customerSessions")),
        tableId: v.optional(v.id("tables")),
        orderType: v.union(
            v.literal("dine_in"),
            v.literal("takeaway"),
            v.literal("delivery"),
            v.literal("walkin"),
            v.literal("drivethrough")
        ),
        guestName: v.optional(v.string()),
        guestPhone: v.optional(v.string()),
        guestCount: v.optional(v.number()),
        items: v.array(v.object({
            productId: v.id("products"),
            quantity: v.number(),
            modifiers: v.optional(v.array(v.object({
                name: v.string(),
                option: v.string(),
                price: v.number(),
            }))),
            specialInstructions: v.optional(v.string()),
        })),
        customerNote: v.optional(v.string()),
        source: v.union(
            v.literal("web_qr"),
            v.literal("merchant_app"),
            v.literal("pos_terminal"),
            v.literal("phone")
        ),
    },
    handler: async (ctx, args) => {
        const restaurant = await ctx.db.get(args.restaurantId);
        if (!restaurant) throw new Error("Restaurant not found");

        // Calculate totals
        let subtotal = 0;
        const orderItems = [];

        for (const item of args.items) {
            const product = await ctx.db.get(item.productId);
            if (!product) throw new Error(`Product not found: ${item.productId}`);
            if (!product.isAvailable) throw new Error(`Product not available: ${product.name}`);

            let itemTotal = product.price * item.quantity;
            
            // Add modifier prices
            if (item.modifiers) {
                for (const mod of item.modifiers) {
                    itemTotal += mod.price * item.quantity;
                }
            }

            subtotal += itemTotal;

            orderItems.push({
                productId: item.productId,
                quantity: item.quantity,
                unitPrice: product.price,
                totalPrice: itemTotal,
                modifiers: item.modifiers,
                specialInstructions: item.specialInstructions,
                status: "pending" as const,
            });

            // Update inventory if tracking
            if (product.trackInventory) {
                const newStock = (product.currentStock ?? 0) - item.quantity;
                await ctx.db.patch(item.productId, { currentStock: newStock });
            }
        }

        const taxRate = restaurant.taxRate ?? 0;
        const taxAmount = Math.round(subtotal * (taxRate / 100));
        const serviceCharge = restaurant.serviceChargeRate 
            ? Math.round(subtotal * (restaurant.serviceChargeRate / 100))
            : 0;
        const total = subtotal + taxAmount + serviceCharge;

        const orderId = await ctx.db.insert("orders", {
            restaurantId: args.restaurantId,
            sessionId: args.sessionId,
            tableId: args.tableId,
            orderType: args.orderType,
            status: "pending",
            paymentStatus: "pending",
            guestName: args.guestName,
            guestPhone: args.guestPhone,
            guestCount: args.guestCount,
            subtotal,
            taxAmount,
            serviceCharge,
            discountAmount: 0,
            total,
            createdAt: Date.now(),
            updatedAt: Date.now(),
            customerNote: args.customerNote,
            source: args.source,
        });

        // Insert order items
        for (const item of orderItems) {
            await ctx.db.insert("orderItems", {
                orderId,
                ...item,
            });
        }

        return { orderId, total };
    },
});

// ===== MERCHANT MUTATIONS =====

export const updateOrderStatus = mutation({
    args: {
        orderId: v.id("orders"),
        status: v.union(
            v.literal("pending"),
            v.literal("confirmed"),
            v.literal("preparing"),
            v.literal("ready"),
            v.literal("served"),
            v.literal("completed"),
            v.literal("cancelled"),
            v.literal("refunded")
        ),
    },
    handler: async (ctx, args) => {
        const user = await getCurrentUser(ctx);
        if (!user) throw new Error("Unauthorized");

        const order = await ctx.db.get(args.orderId);
        if (!order) throw new Error("Order not found");

        const updates: any = {
            status: args.status,
            updatedAt: Date.now(),
        };

        if (args.status === "completed") {
            updates.completedAt = Date.now();
        }

        await ctx.db.patch(args.orderId, updates);

        return { success: true };
    },
});

export const updateOrderItemStatus = mutation({
    args: {
        itemId: v.id("orderItems"),
        status: v.union(
            v.literal("pending"),
            v.literal("preparing"),
            v.literal("ready"),
            v.literal("served"),
            v.literal("cancelled")
        ),
    },
    handler: async (ctx, args) => {
        const user = await getCurrentUser(ctx);
        if (!user) throw new Error("Unauthorized");

        await ctx.db.patch(args.itemId, { status: args.status });

        return { success: true };
    },
});

export const cancelOrder = mutation({
    args: {
        orderId: v.id("orders"),
        reason: v.optional(v.string()),
    },
    handler: async (ctx, args) => {
        const user = await getCurrentUser(ctx);
        if (!user) throw new Error("Unauthorized");

        const order = await ctx.db.get(args.orderId);
        if (!order) throw new Error("Order not found");

        // Restore inventory
        const items = await ctx.db
            .query("orderItems")
            .withIndex("by_order", (q) => q.eq("orderId", args.orderId))
            .collect();

        for (const item of items) {
            const product = await ctx.db.get(item.productId);
            if (product && product.trackInventory) {
                const newStock = (product.currentStock ?? 0) + item.quantity;
                await ctx.db.patch(item.productId, { currentStock: newStock });
            }
        }

        await ctx.db.patch(args.orderId, {
            status: "cancelled",
            updatedAt: Date.now(),
            staffNote: args.reason,
        });

        return { success: true };
    },
});

export const closeSession = mutation({
    args: {
        sessionId: v.id("customerSessions"),
    },
    handler: async (ctx, args) => {
        const user = await getCurrentUser(ctx);
        if (!user) throw new Error("Unauthorized");
        
        const session = await ctx.db.get(args.sessionId);
        if (!session) throw new Error("Session not found");

        await ctx.db.patch(args.sessionId, {
            status: "completed",
            endedAt: Date.now(),
        });

        // Free up table
        if (session.tableId) {
            await ctx.db.patch(session.tableId, { status: "available" });
        }

        return { success: true };
    },
});
