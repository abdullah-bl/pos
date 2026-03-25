import { query } from "../_generated/server";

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

export const getProfile = query({
    args: {},
    handler: async (ctx) => {
        const user = await getCurrentUser(ctx);
        if (!user) return null;

        const profile = await ctx.db
            .query("merchants")
            .withIndex("by_user", (q: any) => q.eq("userId", user._id))
            .first();

        return profile;
    },
});
