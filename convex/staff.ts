import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

// Get staff for organization
export const listByOrganization = query({
    args: { organizationId: v.id("organizations") },
    handler: async (ctx, args) => {
        return await ctx.db
            .query("staff")
            .withIndex("organization", (q) => q.eq("organizationId", args.organizationId))
            .filter((q) => q.eq(q.field("isActive"), true))
            .collect();
    },
});

// Get staff for branch
export const listByBranch = query({
    args: { branchId: v.id("branches") },
    handler: async (ctx, args) => {
        return await ctx.db
            .query("staff")
            .withIndex("branch", (q) => q.eq("branchId", args.branchId))
            .filter((q) => q.eq(q.field("isActive"), true))
            .collect();
    },
});

// Verify PIN
export const verifyPin = query({
    args: { 
        organizationId: v.id("organizations"),
        pin: v.string(),
    },
    handler: async (ctx, args) => {
        const staff = await ctx.db
            .query("staff")
            .withIndex("organization", (q) => q.eq("organizationId", args.organizationId))
            .filter((q) => 
                q.and(
                    q.eq(q.field("isActive"), true),
                    q.eq(q.field("pin"), args.pin)
                )
            )
            .first();

        if (!staff) return null;

        const branch = await ctx.db.get(staff.branchId);
        return { ...staff, branch };
    },
});

// Create staff member
export const create = mutation({
    args: {
        organizationId: v.id("organizations"),
        branchId: v.id("branches"),
        name: v.string(),
        pin: v.string(),
        role: v.union(
            v.literal("cashier"),
            v.literal("kitchen"),
        ),
    },
    handler: async (ctx, args) => {
        const identity = await ctx.auth.getUserIdentity();
        if (!identity) throw new Error("Not authenticated");

        const user = await ctx.db
            .query("users")
            .withIndex("clerkId", (q) => q.eq("clerkId", identity.subject))
            .first();

        if (!user) throw new Error("User not found");

        // Check if PIN already exists
        const existing = await ctx.db
            .query("staff")
            .withIndex("organization", (q) => q.eq("organizationId", args.organizationId))
            .filter((q) => q.eq(q.field("pin"), args.pin))
            .first();

        if (existing) throw new Error("PIN already in use");

        return await ctx.db.insert("staff", {
            organizationId: args.organizationId,
            branchId: args.branchId,
            name: args.name,
            pin: args.pin,
            role: args.role,
            isActive: true,
            createdAt: Date.now(),
            createdBy: user._id,
        });
    },
});

// Deactivate staff
export const deactivate = mutation({
    args: { id: v.id("staff") },
    handler: async (ctx, args) => {
        await ctx.db.patch(args.id, { isActive: false });
    },
});
