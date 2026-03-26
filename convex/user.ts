import { query, mutation, internalMutation } from "./_generated/server";
import { v } from "convex/values";

// ============================================
// QUERIES
// ============================================

/**
 * Get current user with organization
 */
export const current = query({
    handler: async (ctx) => {
        const identity = await ctx.auth.getUserIdentity();
        if (!identity) return null;

        const user = await ctx.db
            .query("users")
            .withIndex("clerkId", (q) => q.eq("clerkId", identity.subject))
            .first();

        if (!user) return null;

        // Get organization if owner
        const organization = await ctx.db
            .query("organizations")
            .withIndex("owner", (q) => q.eq("ownerId", user._id))
            .first();

        return { 
            user, 
            organization,
            isOwner: !!organization,
        };
    },
});

/**
 * Check if user needs onboarding
 */
export const needsOnboarding = query({
    handler: async (ctx) => {
        const identity = await ctx.auth.getUserIdentity();
        if (!identity) return false;

        const user = await ctx.db
            .query("users")
            .withIndex("clerkId", (q) => q.eq("clerkId", identity.subject))
            .first();

        if (!user) return true;

        // Check if user has an organization
        const organization = await ctx.db
            .query("organizations")
            .withIndex("owner", (q) => q.eq("ownerId", user._id))
            .first();

        return !organization;
    },
});

/**
 * Get user's organizations
 */
export const organizations = query({
    handler: async (ctx) => {
        const identity = await ctx.auth.getUserIdentity();
        if (!identity) return [];

        const user = await ctx.db
            .query("users")
            .withIndex("clerkId", (q) => q.eq("clerkId", identity.subject))
            .first();

        if (!user) return [];

        // Get organization
        const org = await ctx.db
            .query("organizations")
            .withIndex("owner", (q) => q.eq("ownerId", user._id))
            .first();

        return org ? [org] : [];
    },
});

// ============================================
// MUTATIONS
// ============================================

/**
 * Sync user from Clerk Webhook
 */
export const processClerkWebhook = internalMutation({
    args: {
        clerkId: v.string(),
        email: v.string(),
        name: v.optional(v.string()),
        phone: v.optional(v.string()),
        image: v.optional(v.string()),
    },
    handler: async (ctx, args) => {
        // Check if user exists
        let user = await ctx.db
            .query("users")
            .withIndex("clerkId", (q) => q.eq("clerkId", args.clerkId))
            .first();

        if (user) {
            // Update user
            await ctx.db.patch(user._id, {
                email: args.email,
                name: args.name,
                phone: args.phone,
                image: args.image,
                lastSignInAt: Date.now(), // we might not want to update sign in at here, just keep it for now or delete it
            });
            return user;
        }

        // Create new user
        const userId = await ctx.db.insert("users", {
            clerkId: args.clerkId,
            email: args.email,
            name: args.name,
            phone: args.phone,
            image: args.image,
            role: "owner", // Defaulting to owner for the first user/onboarding
            createdAt: Date.now(),
            lastSignInAt: Date.now(),
        });

        user = await ctx.db.get(userId);

        return user;
    },
});

/**
 * Delete user from Clerk Webhook
 */
export const deleteUserFromWebhook = internalMutation({
    args: {
        clerkId: v.string(),
    },
    handler: async (ctx, args) => {
        const user = await ctx.db
            .query("users")
            .withIndex("clerkId", (q) => q.eq("clerkId", args.clerkId))
            .first();

        if (user) {
            await ctx.db.delete(user._id);
            // Optionally cascade delete other related data if needed
        }
    },
});

/**
 * Update user profile
 */
export const updateProfile = mutation({
    args: {
        name: v.optional(v.string()),
        phone: v.optional(v.string()),
        image: v.optional(v.string()),
    },
    handler: async (ctx, args) => {
        const identity = await ctx.auth.getUserIdentity();
        if (!identity) throw new Error("Not authenticated");

        const user = await ctx.db
            .query("users")
            .withIndex("clerkId", (q) => q.eq("clerkId", identity.subject))
            .first();

        if (!user) throw new Error("User not found");

        await ctx.db.patch(user._id, args);
    },
});
