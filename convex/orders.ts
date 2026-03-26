import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

// ============================================
// QUERIES
// ============================================

// Get active orders (pending, confirmed, preparing, ready)
export const active = query({
    args: { branchId: v.id("branches") },
    handler: async (ctx, args) => {
        const orders = await ctx.db
            .query("orders")
            .withIndex("branch_status", (q) => q.eq("branchId", args.branchId))
            .filter((q) => 
                q.or(
                    q.eq(q.field("status"), "pending"),
                    q.eq(q.field("status"), "confirmed"),
                    q.eq(q.field("status"), "preparing"),
                    q.eq(q.field("status"), "ready")
                )
            )
            .order("asc")
            .collect();

        // Enrich with items
        return await Promise.all(
            orders.map(async (order) => {
                const items = await ctx.db
                    .query("orderItems")
                    .withIndex("order", (q) => q.eq("orderId", order._id))
                    .collect();

                return { ...order, items };
            })
        );
    },
});

// Get orders for branch with filters
export const list = query({
    args: {
        branchId: v.id("branches"),
        status: v.optional(v.union(
            v.literal("pending"),
            v.literal("confirmed"),
            v.literal("preparing"),
            v.literal("ready"),
            v.literal("served"),
            v.literal("completed"),
            v.literal("cancelled")
        )),
        limit: v.optional(v.number()),
    },
    handler: async (ctx, args) => {
        if (args.status) {
            return await ctx.db
                .query("orders")
                .withIndex("branch_status", (q) => 
                    q.eq("branchId", args.branchId).eq("status", args.status!)
                )
                .order("desc")
                .take(args.limit ?? 50);
        }

        return await ctx.db
            .query("orders")
            .withIndex("branch_created", (q) => q.eq("branchId", args.branchId))
            .order("desc")
            .take(args.limit ?? 50);
    },
});

// Get order with items
export const get = query({
    args: { orderId: v.id("orders") },
    handler: async (ctx, args) => {
        const order = await ctx.db.get(args.orderId);
        if (!order) return null;

        const items = await ctx.db
            .query("orderItems")
            .withIndex("order", (q) => q.eq("orderId", args.orderId))
            .collect();

        return { ...order, items };
    },
});

// ============================================
// MUTATIONS
// ============================================

// Create new order
export const create = mutation({
    args: {
        branchId: v.id("branches"),
        staffId: v.id("staff"),
        type: v.union(
            v.literal("dine_in"),
            v.literal("walk_in"),
            v.literal("drive_through")
        ),
        tableNumber: v.optional(v.string()),
        items: v.array(v.object({
            productId: v.id("products"),
            quantity: v.number(),
            price: v.number(),
            note: v.optional(v.string()),
        })),
        customerNote: v.optional(v.string()),
    },
    handler: async (ctx, args) => {
        // Get branch and organization
        const branch = await ctx.db.get(args.branchId);
        if (!branch) throw new Error("Branch not found");

        const org = await ctx.db.get(branch.organizationId);
        if (!org) throw new Error("Organization not found");

        // Calculate totals
        let subtotal = 0;
        const orderItems: any[] = [];

        for (const item of args.items) {
            const product = await ctx.db.get(item.productId);
            if (!product) throw new Error(`Product ${item.productId} not found`);
            if (!product.isAvailable) throw new Error(`${product.name} is not available`);

            const itemTotal = product.price * item.quantity;
            subtotal += itemTotal;

            orderItems.push({
                productId: item.productId,
                name: product.name,
                quantity: item.quantity,
                unitPrice: product.price,
                totalPrice: itemTotal,
                note: item.note,
                status: "pending" as const,
            });

            // Update stock if tracking
            if (product.trackStock && product.stock !== undefined) {
                const newStock = product.stock - item.quantity;
                if (newStock < 0) {
                    throw new Error(`Insufficient stock for ${product.name}`);
                }
                await ctx.db.patch(item.productId, { stock: newStock });
            }
        }

        // Calculate tax
        const taxAmount = org.taxEnabled 
            ? Math.round(subtotal * (org.taxRate / 100))
            : 0;
        const total = subtotal + taxAmount;

        const now = Date.now();

        // Create order
        const orderId = await ctx.db.insert("orders", {
            organizationId: org._id,
            branchId: args.branchId,
            staffId: args.staffId,
            deviceId: "temp" as any, // TODO: Get from session
            type: args.type,
            tableNumber: args.tableNumber,
            status: "pending",
            subtotal,
            taxAmount,
            total,
            customerNote: args.customerNote,
            createdAt: now,
        });

        // Create order items
        for (const item of orderItems) {
            await ctx.db.insert("orderItems", {
                orderId,
                ...item,
            });
        }

        return { orderId, total };
    },
});

// Update order status
export const updateStatus = mutation({
    args: {
        orderId: v.id("orders"),
        status: v.union(
            v.literal("pending"),
            v.literal("confirmed"),
            v.literal("preparing"),
            v.literal("ready"),
            v.literal("served"),
            v.literal("completed"),
            v.literal("cancelled")
        ),
    },
    handler: async (ctx, args) => {
        const order = await ctx.db.get(args.orderId);
        if (!order) throw new Error("Order not found");

        const updates: any = { status: args.status };

        if (args.status === "completed") {
            updates.completedAt = Date.now();
        }

        await ctx.db.patch(args.orderId, updates);
    },
});

// Cancel order
export const cancel = mutation({
    args: {
        orderId: v.id("orders"),
        reason: v.optional(v.string()),
    },
    handler: async (ctx, args) => {
        const order = await ctx.db.get(args.orderId);
        if (!order) throw new Error("Order not found");

        if (order.status === "completed" || order.status === "cancelled") {
            throw new Error("Cannot cancel completed or already cancelled orders");
        }

        // Restore stock
        const items = await ctx.db
            .query("orderItems")
            .withIndex("order", (q) => q.eq("orderId", args.orderId))
            .collect();

        for (const item of items) {
            const product = await ctx.db.get(item.productId);
            if (product && product.trackStock && product.stock !== undefined) {
                await ctx.db.patch(item.productId, {
                    stock: product.stock + item.quantity,
                });
            }
        }

        await ctx.db.patch(args.orderId, {
            status: "cancelled",
            staffNote: args.reason,
        });
    },
});
