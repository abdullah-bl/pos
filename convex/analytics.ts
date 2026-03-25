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

export const getTodayStats = query({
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
            .collect();

        const completedOrders = orders.filter(o => o.status === "completed");
        const cancelledOrders = orders.filter(o => o.status === "cancelled");

        const totalRevenue = completedOrders.reduce((sum, o) => sum + o.total, 0);
        const totalTax = completedOrders.reduce((sum, o) => sum + o.taxAmount, 0);
        const totalTips = completedOrders.reduce((sum, o) => sum + (o.tip ?? 0), 0);

        const refundedAmount = orders
            .filter(o => o.status === "refunded" || o.status === "cancelled")
            .reduce((sum, o) => sum + o.total, 0);

        // Calculate average order value
        const averageOrderValue = completedOrders.length > 0 
            ? totalRevenue / completedOrders.length 
            : 0;

        // Count items sold
        let itemsSold = 0;
        for (const order of completedOrders) {
            const items = await ctx.db
                .query("orderItems")
                .withIndex("by_order", (q) => q.eq("orderId", order._id))
                .collect();
            itemsSold += items.reduce((sum, item) => sum + item.quantity, 0);
        }

        return {
            totalOrders: orders.length,
            completedOrders: completedOrders.length,
            cancelledOrders: cancelledOrders.length,
            totalRevenue,
            totalTax,
            totalTips,
            averageOrderValue,
            itemsSold,
            refundedAmount,
        };
    },
});

export const getSalesByHour = query({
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
            .filter((q) => q.eq(q.field("status"), "completed"))
            .collect();

        // Group by hour
        const hourlySales: Record<number, { orders: number; revenue: number }> = {};
        
        for (let i = 0; i < 24; i++) {
            hourlySales[i] = { orders: 0, revenue: 0 };
        }

        for (const order of orders) {
            const hour = new Date(order.createdAt).getHours();
            hourlySales[hour].orders += 1;
            hourlySales[hour].revenue += order.total;
        }

        return Object.entries(hourlySales).map(([hour, data]) => ({
            hour: parseInt(hour),
            ...data,
        }));
    },
});

export const getTopProducts = query({
    args: { 
        restaurantId: v.id("restaurants"),
        days: v.optional(v.number()),
        limit: v.optional(v.number()),
    },
    handler: async (ctx, args) => {
        const user = await getCurrentUser(ctx);
        if (!user) throw new Error("Unauthorized");

        const days = args.days ?? 30;
        const cutoffDate = Date.now() - (days * 24 * 60 * 60 * 1000);

        const orders = await ctx.db
            .query("orders")
            .withIndex("by_restaurant_created", (q) => 
                q.eq("restaurantId", args.restaurantId).gte("createdAt", cutoffDate)
            )
            .filter((q) => q.eq(q.field("status"), "completed"))
            .collect();

        const productSales: Record<string, { 
            productId: string; 
            name: string; 
            quantity: number; 
            revenue: number;
        }> = {};

        for (const order of orders) {
            const items = await ctx.db
                .query("orderItems")
                .withIndex("by_order", (q) => q.eq("orderId", order._id))
                .collect();

            for (const item of items) {
                const product = await ctx.db.get(item.productId);
                if (!product) continue;

                const key = item.productId;
                if (!productSales[key]) {
                    productSales[key] = {
                        productId: key,
                        name: product.name,
                        quantity: 0,
                        revenue: 0,
                    };
                }
                productSales[key].quantity += item.quantity;
                productSales[key].revenue += item.totalPrice;
            }
        }

        return Object.values(productSales)
            .sort((a, b) => b.quantity - a.quantity)
            .slice(0, args.limit ?? 10);
    },
});

export const getRevenueByCategory = query({
    args: { 
        restaurantId: v.id("restaurants"),
        days: v.optional(v.number()),
    },
    handler: async (ctx, args) => {
        const user = await getCurrentUser(ctx);
        if (!user) throw new Error("Unauthorized");

        const days = args.days ?? 30;
        const cutoffDate = Date.now() - (days * 24 * 60 * 60 * 1000);

        const orders = await ctx.db
            .query("orders")
            .withIndex("by_restaurant_created", (q) => 
                q.eq("restaurantId", args.restaurantId).gte("createdAt", cutoffDate)
            )
            .filter((q) => q.eq(q.field("status"), "completed"))
            .collect();

        const categoryRevenue: Record<string, { 
            categoryId: string | null; 
            name: string; 
            revenue: number;
            orderCount: number;
        }> = {};

        for (const order of orders) {
            const items = await ctx.db
                .query("orderItems")
                .withIndex("by_order", (q) => q.eq("orderId", order._id))
                .collect();

            for (const item of items) {
                const product = await ctx.db.get(item.productId);
                if (!product) continue;

                const categoryId = product.categoryId ?? "uncategorized";
                const category = categoryId !== "uncategorized" 
                    ? await ctx.db.get(categoryId) 
                    : null;

                if (!categoryRevenue[categoryId]) {
                    categoryRevenue[categoryId] = {
                        categoryId: categoryId === "uncategorized" ? null : categoryId,
                        name: category?.name ?? "Uncategorized",
                        revenue: 0,
                        orderCount: 0,
                    };
                }
                categoryRevenue[categoryId].revenue += item.totalPrice;
                categoryRevenue[categoryId].orderCount += 1;
            }
        }

        return Object.values(categoryRevenue).sort((a, b) => b.revenue - a.revenue);
    },
});

export const getOrderTypesBreakdown = query({
    args: { 
        restaurantId: v.id("restaurants"),
        days: v.optional(v.number()),
    },
    handler: async (ctx, args) => {
        const user = await getCurrentUser(ctx);
        if (!user) throw new Error("Unauthorized");

        const days = args.days ?? 30;
        const cutoffDate = Date.now() - (days * 24 * 60 * 60 * 1000);

        const orders = await ctx.db
            .query("orders")
            .withIndex("by_restaurant_created", (q) => 
                q.eq("restaurantId", args.restaurantId).gte("createdAt", cutoffDate)
            )
            .filter((q) => q.eq(q.field("status"), "completed"))
            .collect();

        const breakdown = {
            dine_in: { count: 0, revenue: 0 },
            takeaway: { count: 0, revenue: 0 },
            delivery: { count: 0, revenue: 0 },
            walkin: { count: 0, revenue: 0 },
            drivethrough: { count: 0, revenue: 0 },
        };

        for (const order of orders) {
            const type = order.orderType;
            if (breakdown[type]) {
                breakdown[type].count += 1;
                breakdown[type].revenue += order.total;
            }
        }

        return breakdown;
    },
});

export const getPaymentMethodsBreakdown = query({
    args: { 
        restaurantId: v.id("restaurants"),
        days: v.optional(v.number()),
    },
    handler: async (ctx, args) => {
        const user = await getCurrentUser(ctx);
        if (!user) throw new Error("Unauthorized");

        const days = args.days ?? 30;
        const cutoffDate = Date.now() - (days * 24 * 60 * 60 * 1000);

        const orders = await ctx.db
            .query("orders")
            .withIndex("by_restaurant_created", (q) => 
                q.eq("restaurantId", args.restaurantId).gte("createdAt", cutoffDate)
            )
            .filter((q) => q.eq(q.field("status"), "completed"))
            .collect();

        const breakdown: Record<string, { count: number; amount: number }> = {};

        for (const order of orders) {
            const payments = await ctx.db
                .query("payments")
                .withIndex("by_order", (q) => q.eq("orderId", order._id))
                .collect();

            for (const payment of payments) {
                if (payment.status !== "completed") continue;

                const method = payment.method;
                if (!breakdown[method]) {
                    breakdown[method] = { count: 0, amount: 0 };
                }
                breakdown[method].count += 1;
                breakdown[method].amount += payment.amount;
            }
        }

        return breakdown;
    },
});

// ===== MUTATIONS =====

export const recordDailyAnalytics = mutation({
    args: { 
        restaurantId: v.id("restaurants"),
        date: v.string(),
    },
    handler: async (ctx, args) => {
        const user = await getCurrentUser(ctx);
        if (!user) throw new Error("Unauthorized");

        const date = new Date(args.date);
        const startOfDay = date.getTime();
        const endOfDay = startOfDay + (24 * 60 * 60 * 1000);

        const orders = await ctx.db
            .query("orders")
            .withIndex("by_restaurant_created", (q) => 
                q.eq("restaurantId", args.restaurantId)
                    .gte("createdAt", startOfDay)
                    .lt("createdAt", endOfDay)
            )
            .collect();

        const completedOrders = orders.filter(o => o.status === "completed");
        const cancelledOrders = orders.filter(o => o.status === "cancelled");

        const totalRevenue = completedOrders.reduce((sum, o) => sum + o.total, 0);
        const totalTax = completedOrders.reduce((sum, o) => sum + o.taxAmount, 0);
        const totalTips = completedOrders.reduce((sum, o) => sum + (o.tip ?? 0), 0);
        const refundedAmount = orders
            .filter(o => o.status === "refunded" || o.status === "cancelled")
            .reduce((sum, o) => sum + o.total, 0);

        const averageOrderValue = completedOrders.length > 0 
            ? totalRevenue / completedOrders.length 
            : 0;

        // Count items and unique customers
        let itemsSold = 0;
        const uniqueCustomers = new Set();
        
        // Breakdown by order type
        const orderTypeBreakdown = {
            dineIn: 0,
            takeaway: 0,
            delivery: 0,
            walkIn: 0,
            driveThrough: 0,
        };

        for (const order of completedOrders) {
            if (order.userId) uniqueCustomers.add(order.userId);
            if (order.sessionId) uniqueCustomers.add(order.sessionId);
            if (order.guestPhone) uniqueCustomers.add(order.guestPhone);

            const items = await ctx.db
                .query("orderItems")
                .withIndex("by_order", (q) => q.eq("orderId", order._id))
                .collect();
            itemsSold += items.reduce((sum, item) => sum + item.quantity, 0);

            // Count by order type
            switch (order.orderType) {
                case "dine_in": orderTypeBreakdown.dineIn++; break;
                case "takeaway": orderTypeBreakdown.takeaway++; break;
                case "delivery": orderTypeBreakdown.delivery++; break;
                case "walkin": orderTypeBreakdown.walkIn++; break;
                case "drivethrough": orderTypeBreakdown.driveThrough++; break;
            }
        }

        // Check for existing analytics
        const existing = await ctx.db
            .query("dailyAnalytics")
            .withIndex("by_restaurant_date", (q) => 
                q.eq("restaurantId", args.restaurantId).eq("date", args.date)
            )
            .first();

        const analyticsData = {
            restaurantId: args.restaurantId,
            date: args.date,
            totalOrders: orders.length,
            totalRevenue,
            totalTax,
            totalTips,
            averageOrderValue,
            uniqueCustomers: uniqueCustomers.size,
            itemsSold,
            cancelledOrders: cancelledOrders.length,
            refundedAmount,
            dineInOrders: orderTypeBreakdown.dineIn,
            takeawayOrders: orderTypeBreakdown.takeaway,
            deliveryOrders: orderTypeBreakdown.delivery,
            walkInOrders: orderTypeBreakdown.walkIn,
            driveThroughOrders: orderTypeBreakdown.driveThrough,
        };

        if (existing) {
            await ctx.db.patch(existing._id, analyticsData);
        } else {
            await ctx.db.insert("dailyAnalytics", analyticsData);
        }

        return { success: true };
    },
});
