import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

// Helper function to get the current authenticated user from Clerk
async function getCurrentUser(ctx: any) {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return null;
    
    // Look up user by Clerk ID
    const user = await ctx.db
        .query("users")
        .withIndex("clerkId", (q: any) => q.eq("clerkId", identity.subject))
        .first();

    return user;
}

// Helper function to get or create user from Clerk identity
async function getOrCreateUser(ctx: any) {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return null;
    
    // Look up user by Clerk ID
    let user = await ctx.db
        .query("users")
        .withIndex("clerkId", (q: any) => q.eq("clerkId", identity.subject))
        .first();

    // Create user if doesn't exist
    if (!user) {
        const userId = await ctx.db.insert("users", {
            clerkId: identity.subject,
            name: identity.name || identity.givenName || undefined,
            email: identity.email || undefined,
            emailVerified: identity.emailVerified || undefined,
            image: identity.pictureUrl || undefined,
            role: "customer", // Default role
            isEnabled: true,
            createdAt: Date.now(),
            lastSignInAt: Date.now(),
        });
        user = await ctx.db.get(userId);
    } else {
        // Update last sign in
        await ctx.db.patch(user._id, {
            lastSignInAt: Date.now(),
        });
    }
    
    return user;
}

export const current = query({
    args: {},
    handler: async (ctx) => {
        const user = await getOrCreateUser(ctx);
        return user;
    },
});

export const getById = query({
    args: { id: v.id("users") },
    handler: async (ctx, args) => {
        return await ctx.db.get(args.id);
    },
});

export const becomeMerchant = mutation({
    args: {},
    handler: async (ctx) => {
        const user = await getCurrentUser(ctx);
        if (!user) throw new Error("Unauthorized");

        // Update user role
        await ctx.db.patch(user._id, { role: "merchant" });

        // Initialize merchant profile if not exists
        const existingMerchant = await ctx.db
            .query("merchants")
            .withIndex("by_user", (q) => q.eq("userId", user._id))
            .first();

        if (!existingMerchant) {
            await ctx.db.insert("merchants", {
                userId: user._id,
                businessName: user.name || "",
                status: "pending",
                updatedAt: Date.now()
            });
        }

        return { success: true };
    },
});

export const update = mutation({
    args: {
        name: v.string(),
        phone: v.optional(v.string()),
        image: v.optional(v.string()),
    },
    handler: async (ctx, args) => {
        const user = await getCurrentUser(ctx);
        if (!user) throw new Error("Unauthorized");

        await ctx.db.patch(user._id, { 
            name: args.name,
            phone: args.phone,
            image: args.image,
        });
    },
});

export const ensureRole = mutation({
    args: {},
    handler: async (ctx) => {
        const user = await getCurrentUser(ctx);
        if (!user) return;

        if (!user.role) {
            await ctx.db.patch(user._id, { role: "customer" });
        }
    },
});

// Admin function to update user role
export const updateRole = mutation({
    args: {
        userId: v.id("users"),
        role: v.union(
            v.literal("customer"),
            v.literal("merchant"),
            v.literal("admin")
        ),
    },
    handler: async (ctx, args) => {
        const currentUser = await getCurrentUser(ctx);
        if (!currentUser || currentUser.role !== "admin") {
            throw new Error("Unauthorized - Admin only");
        }

        await ctx.db.patch(args.userId, { role: args.role });
        return { success: true };
    },
});
