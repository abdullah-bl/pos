import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

// ============================================
// QUERIES
// ============================================

// Get payment by ID
export const get = query({
    args: { id: v.id("payments") },
    handler: async (ctx, args) => {
        return await ctx.db.get(args.id);
    },
});

// Get payments for order
export const getByOrder = query({
    args: { orderId: v.id("orders") },
    handler: async (ctx, args) => {
        return await ctx.db
            .query("payments")
            .withIndex("order", (q) => q.eq("orderId", args.orderId))
            .collect();
    },
});

// ============================================
// MUTATIONS
// ============================================

// Create payment
export const create = mutation({
    args: {
        orderId: v.id("orders"),
        branchId: v.id("branches"),
        amount: v.number(),
        method: v.union(
            v.literal("cash"),
            v.literal("card"),
            v.literal("nfc")
        ),
        transactionId: v.optional(v.string()),
    },
    handler: async (ctx, args) => {
        const now = Date.now();
        
        const paymentId = await ctx.db.insert("payments", {
            orderId: args.orderId,
            branchId: args.branchId,
            amount: args.amount,
            method: args.method,
            status: "completed",
            transactionId: args.transactionId,
            createdAt: now,
            processedAt: now,
        });
        
        // Update order status to confirmed
        await ctx.db.patch(args.orderId, {
            status: "confirmed",
        });
        
        return paymentId;
    },
});

// Create pending NFC payment (waiting for tap)
export const createPending = mutation({
    args: {
        orderId: v.id("orders"),
        branchId: v.id("branches"),
        amount: v.number(),
    },
    handler: async (ctx, args) => {
        const paymentId = await ctx.db.insert("payments", {
            orderId: args.orderId,
            branchId: args.branchId,
            amount: args.amount,
            method: "nfc",
            status: "pending",
            createdAt: Date.now(),
        });
        
        return paymentId;
    },
});

// Confirm NFC payment (after successful tap)
export const confirmNFC = mutation({
    args: {
        paymentId: v.id("payments"),
        transactionId: v.string(),
    },
    handler: async (ctx, args) => {
        const payment = await ctx.db.get(args.paymentId);
        if (!payment) throw new Error("Payment not found");
        
        await ctx.db.patch(args.paymentId, {
            status: "completed",
            transactionId: args.transactionId,
            processedAt: Date.now(),
        });
        
        // Update order
        await ctx.db.patch(payment.orderId, {
            status: "confirmed",
        });
        
        return { success: true };
    },
});

// Cancel payment
export const cancel = mutation({
    args: { paymentId: v.id("payments") },
    handler: async (ctx, args) => {
        await ctx.db.patch(args.paymentId, {
            status: "failed",
        });
    },
});
