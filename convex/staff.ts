import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

// ============================================
// QUERIES
// ============================================

// Get staff for organization
export const listByOrganization = query({
    args: { organizationId: v.id("organizations") },
    handler: async (ctx, args) => {
        const staff = await ctx.db
            .query("staff")
            .withIndex("organization", (q) => 
                q.eq("organizationId", args.organizationId)
            )
            .filter((q) => q.eq(q.field("isActive"), true))
            .collect();

        return await enrichStaff(staff, ctx);
    },
});

// Get staff for branch
export const listByBranch = query({
    args: { branchId: v.id("branches") },
    handler: async (ctx, args) => {
        const staff = await ctx.db
            .query("staff")
            .withIndex("branch", (q) => q.eq("branchId", args.branchId))
            .filter((q) => q.eq(q.field("isActive"), true))
            .collect();

        return await enrichStaff(staff, ctx);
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
            .withIndex("organization", (q) => 
                q.eq("organizationId", args.organizationId)
            )
            .filter((q) => 
                q.and(
                    q.eq(q.field("isActive"), true),
                    q.eq(q.field("pin"), args.pin)
                )
            )
            .first();

        if (!staff) return null;

        // Get branch details
        const branch = await ctx.db.get(staff.branchId);
        
        return {
            ...staff,
            branch,
        };
    },
});

// Get staff member by ID
export const get = query({
    args: { id: v.id("staff") },
    handler: async (ctx, args) => {
        const staff = await ctx.db.get(args.id);
        if (!staff) return null;
        
        // Get branch details
        const branch = await ctx.db.get(staff.branchId);
        return { ...staff, branch };
    },
});

// Helper to enrich staff with branch data
async function enrichStaff(staff: any[], ctx: any) {
    return await Promise.all(
        staff.map(async (s) => {
            const branch = await ctx.db.get(s.branchId);
            return { ...s, branch };
        })
    );
}

// ============================================
// MUTATIONS
// ============================================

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

        // Verify permission
        const user = await ctx.db
            .query("users")
            .withIndex("clerkId", (q) => q.eq("clerkId", identity.subject))
            .first();

        if (!user) throw new Error("User not found");

        // Check if PIN already exists in this organization
        const existing = await ctx.db
            .query("staff")
            .withIndex("organization", (q) => 
                q.eq("organizationId", args.organizationId)
            )
            .filter((q) => q.eq(q.field("pin"), args.pin))
            .first();

        if (existing) throw new Error("PIN already in use");

        const staffId = await ctx.db.insert("staff", {
            organizationId: args.organizationId,
            branchId: args.branchId,
            name: args.name,
            pin: args.pin,
            role: args.role,
            isActive: true,
            createdAt: Date.now(),
            createdBy: user._id,
        });

        return staffId;
    },
});

// Update staff member
export const update = mutation({
    args: {
        id: v.id("staff"),
        name: v.optional(v.string()),
        pin: v.optional(v.string()),
        role: v.optional(v.union(
            v.literal("cashier"),
            v.literal("kitchen")
        )),
        isActive: v.optional(v.boolean()),
    },
    handler: async (ctx, args) => {
        const { id, ...updates } = args;
        
        const staff = await ctx.db.get(id);
        if (!staff) throw new Error("Staff not found");

        // Verify permission
        const identity = await ctx.auth.getUserIdentity();
        if (!identity) throw new Error("Not authenticated");

        const user = await ctx.db
            .query("users")
            .withIndex("clerkId", (q) => q.eq("clerkId", identity.subject))
            .first();

        if (!user) throw new Error("User not found");

        // Check if user has permission (owner or manager)
        const userStaff = await ctx.db
            .query("staff")
            .withIndex("organization", (q) => 
                q.eq("organizationId", staff.organizationId)
            )
            .filter((q) => q.eq(q.field("createdBy"), user._id))
            .first();

        if (!userStaff) throw new Error("Unauthorized");

        await ctx.db.patch(id, updates);
    },
});

// Remove staff member (deactivate)
export const deactivate = mutation({
    args: { id: v.id("staff") },
    handler: async (ctx, args) => {
        const staff = await ctx.db.get(args.id);
        if (!staff) throw new Error("Staff not found");

        // Verify permission
        const identity = await ctx.auth.getUserIdentity();
        if (!identity) throw new Error("Not authenticated");

        const user = await ctx.db
            .query("users")
            .withIndex("clerkId", (q) => q.eq("clerkId", identity.subject))
            .first();

        if (!user) throw new Error("User not found");

        // Check if user has permission (owner only)
        const userStaff = await ctx.db
            .query("staff")
            .withIndex("organization", (q) => 
                q.eq("organizationId", staff.organizationId)
            )
            .filter((q) => q.eq(q.field("createdBy"), user._id))
            .first();

        if (!userStaff) throw new Error("Only owners can remove staff");

        await ctx.db.patch(args.id, { isActive: false });
    },
});
