import { v } from "convex/values";
import { mutation } from "../_generated/server";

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

export const updateProfile = mutation({
    args: {
        businessName: v.string(),
        taxId: v.optional(v.string()),
        contactPhone: v.optional(v.string()),
    },
    handler: async (ctx, args) => {
        const user = await getCurrentUser(ctx);
        if (!user) throw new Error("Unauthorized");

        const existing = await ctx.db
            .query("merchants")
            .withIndex("by_user", (q: any) => q.eq("userId", user._id))
            .first();

        if (existing) {
            await ctx.db.patch(existing._id, {
                businessName: args.businessName,
                taxId: args.taxId,
                contactPhone: args.contactPhone,
                updatedAt: Date.now()
            });
        } else {
            await ctx.db.insert("merchants", {
                userId: user._id,
                businessName: args.businessName,
                taxId: args.taxId,
                contactPhone: args.contactPhone,
                status: "active",
                updatedAt: Date.now()
            });
        }

        return { success: true };
    },
});

export const submitApplication = mutation({
    args: {},
    handler: async (ctx) => {
        const user = await getCurrentUser(ctx);
        if (!user) throw new Error("Unauthorized");

        const existing = await ctx.db
            .query("merchants")
            .withIndex("by_user", (q: any) => q.eq("userId", user._id))
            .first();

        if (existing) {
            await ctx.db.patch(existing._id, {
                status: "pending",
                updatedAt: Date.now()
            });
        } else {
            await ctx.db.insert("merchants", {
                userId: user._id,
                businessName: "To Be Updated",
                status: "pending",
                updatedAt: Date.now()
            });
        }

        return { success: true };
    },
});
