import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

// Get today's stats for branch
export const todayStats = query({
    args: { branchId: v.id("branches") },
    handler: async (ctx, args) => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const startOfDay = today.getTime();
        const endOfDay = startOfDay + 86400000; // 24 hours

        const orders = await ctx.db
            .query("orders")
            .withIndex("branch_created", (q) => q.eq("branchId", args.branchId))
            .filter((q) => 
                q.and(
                    q.gte(q.field("createdAt"), startOfDay),
                    q.lt(q.field("createdAt"), endOfDay)
                )
            )
            .collect();

        const completed = orders.filter(o => o.status === "completed");
        const totalRevenue = completed.reduce((sum, o) => sum + o.total, 0);
        const averageOrder = completed.length > 0 ? totalRevenue / completed.length : 0;

        return {
            totalOrders: orders.length,
            completedOrders: completed.length,
            totalRevenue,
            averageOrder,
            pending: orders.filter(o => o.status === "pending").length,
            preparing: orders.filter(o => o.status === "preparing").length,
        };
    },
});

// Get recent orders
export const recentOrders = query({
    args: { branchId: v.id("branches"), limit: v.optional(v.number()) },
    handler: async (ctx, args) => {
        return await ctx.db
            .query("orders")
            .withIndex("branch_created", (q) => q.eq("branchId", args.branchId))
            .order("desc")
            .take(args.limit ?? 10);
    },
});
