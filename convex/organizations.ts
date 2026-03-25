import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

// ============================================
// QUERIES
// ============================================

// Get organization by ID
export const get = query({
    args: { id: v.id("organizations") },
    handler: async (ctx, args) => {
        return await ctx.db.get(args.id);
    },
});

// Get organization by slug
export const getBySlug = query({
    args: { slug: v.string() },
    handler: async (ctx, args) => {
        return await ctx.db
            .query("organizations")
            .withIndex("slug", (q) => q.eq("slug", args.slug))
            .first();
    },
});

// Get all organizations for current user
export const list = query({
    handler: async (ctx) => {
        const identity = await ctx.auth.getUserIdentity();
        if (!identity) return [];

        const user = await ctx.db
            .query("users")
            .withIndex("clerkId", (q) => q.eq("clerkId", identity.subject))
            .first();

        if (!user) return [];

        // Get organization owned by user
        const org = await ctx.db
            .query("organizations")
            .withIndex("owner", (q) => q.eq("ownerId", user._id))
            .first();

        return org ? [org] : [];
    },
});

// Get organization stats
export const stats = query({
    args: { organizationId: v.id("organizations") },
    handler: async (ctx, args) => {
        const branches = await ctx.db
            .query("branches")
            .withIndex("organization", (q) => q.eq("organizationId", args.organizationId))
            .filter((q) => q.eq(q.field("isActive"), true))
            .collect();

        const staff = await ctx.db
            .query("staff")
            .withIndex("organization", (q) => q.eq("organizationId", args.organizationId))
            .filter((q) => q.eq(q.field("isActive"), true))
            .collect();

        return {
            totalBranches: branches.length,
            totalStaff: staff.length,
            rolesBreakdown: {
                cashiers: staff.filter(s => s.role === "cashier").length,
                kitchen: staff.filter(s => s.role === "kitchen").length,
            },
        };
    },
});

// ============================================
// MUTATIONS
// ============================================

// Create new organization (onboarding)
export const create = mutation({
    args: {
        name: v.string(),
        currency: v.string(),
        taxRate: v.number(),
        taxEnabled: v.boolean(),
    },
    handler: async (ctx, args) => {
        const identity = await ctx.auth.getUserIdentity();
        if (!identity) throw new Error("Not authenticated");

        const user = await ctx.db
            .query("users")
            .withIndex("clerkId", (q) => q.eq("clerkId", identity.subject))
            .first();

        if (!user) throw new Error("User not found");

        // Check if user already owns an organization
        const existingOrg = await ctx.db
            .query("organizations")
            .withIndex("owner", (q) => q.eq("ownerId", user._id))
            .first();

        if (existingOrg) {
            throw new Error("You already own an organization");
        }

        // Generate unique slug
        const baseSlug = generateSlug(args.name);
        let slug = baseSlug;
        let counter = 1;

        while (true) {
            const existing = await ctx.db
                .query("organizations")
                .withIndex("slug", (q) => q.eq("slug", slug))
                .first();
            
            if (!existing) break;
            slug = `${baseSlug}-${counter}`;
            counter++;
        }

        const now = Date.now();

        // Create organization
        const orgId = await ctx.db.insert("organizations", {
            name: args.name,
            slug,
            ownerId: user._id,
            currency: args.currency,
            taxRate: args.taxRate,
            taxEnabled: args.taxEnabled,
            isActive: true,
            plan: "free",
            createdAt: now,
        });

        // Create default branch
        const branchId = await ctx.db.insert("branches", {
            organizationId: orgId,
            name: "Main Branch",
            slug: `${slug}-main`,
            enableDineIn: true,
            enableWalkIn: true,
            enableDriveThrough: false,
            isActive: true,
            createdAt: now,
        });

        // Create default category
        await ctx.db.insert("categories", {
            branchId,
            name: "General",
            slug: "general",
            sortOrder: 0,
            isActive: true,
        });

        return { organizationId: orgId, branchId };
    },
});

// Update organization
export const update = mutation({
    args: {
        id: v.id("organizations"),
        name: v.optional(v.string()),
        currency: v.optional(v.string()),
        taxRate: v.optional(v.number()),
        taxEnabled: v.optional(v.boolean()),
        logo: v.optional(v.string()),
        phone: v.optional(v.string()),
        email: v.optional(v.string()),
        address: v.optional(v.string()),
    },
    handler: async (ctx, args) => {
        const { id, ...updates } = args;
        
        const org = await ctx.db.get(id);
        if (!org) throw new Error("Organization not found");

        const identity = await ctx.auth.getUserIdentity();
        if (!identity) throw new Error("Not authenticated");

        const user = await ctx.db
            .query("users")
            .withIndex("clerkId", (q) => q.eq("clerkId", identity.subject))
            .first();

        if (!user || org.ownerId !== user._id) {
            throw new Error("Unauthorized");
        }

        await ctx.db.patch(id, {
            ...updates,
            updatedAt: Date.now(),
        });
    },
});

// Deactivate organization
export const deactivate = mutation({
    args: { id: v.id("organizations") },
    handler: async (ctx, args) => {
        const org = await ctx.db.get(args.id);
        if (!org) throw new Error("Organization not found");

        const identity = await ctx.auth.getUserIdentity();
        if (!identity) throw new Error("Not authenticated");

        const user = await ctx.db
            .query("users")
            .withIndex("clerkId", (q) => q.eq("clerkId", identity.subject))
            .first();

        if (!user || org.ownerId !== user._id) {
            throw new Error("Only the owner can deactivate the organization");
        }

        await ctx.db.patch(args.id, {
            isActive: false,
            updatedAt: Date.now(),
        });
    },
});

// Helper
function generateSlug(text: string): string {
    return text
        .toLowerCase()
        .trim()
        .replace(/\s+/g, '-')
        .replace(/[^a-z0-9-]/g, '')
        .replace(/-+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 50);
}
