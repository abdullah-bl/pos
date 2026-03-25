import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

// Register device
export const register = mutation({
    args: {
        organizationId: v.id("organizations"),
        branchId: v.id("branches"),
        name: v.string(),
        type: v.union(
            v.literal("cashier"),
            v.literal("kitchen"),
            v.literal("display"),
            v.literal("kiosk")
        ),
        requirePin: v.boolean(),
    },
    handler: async (ctx, args) => {
        const identity = await ctx.auth.getUserIdentity();
        if (!identity) throw new Error("Not authenticated");

        const user = await ctx.db
            .query("users")
            .withIndex("clerkId", (q) => q.eq("clerkId", identity.subject))
            .first();

        if (!user) throw new Error("User not found");

        const deviceId = `device_${Date.now()}_${Math.random().toString(36).substring(2, 15)}`;

        return await ctx.db.insert("devices", {
            organizationId: args.organizationId,
            branchId: args.branchId,
            name: args.name,
            type: args.type,
            deviceId,
            requirePin: args.requirePin,
            isActive: true,
            isSetup: true,
            registeredAt: Date.now(),
            registeredBy: user._id,
        });
    },
});

// Get device by ID
export const getByDeviceId = query({
    args: { deviceId: v.string() },
    handler: async (ctx, args) => {
        const device = await ctx.db
            .query("devices")
            .withIndex("deviceId", (q) => q.eq("deviceId", args.deviceId))
            .first();

        if (!device) return null;

        const branch = await ctx.db.get(device.branchId);
        const organization = await ctx.db.get(device.organizationId);

        return { ...device, branch, organization };
    },
});

// List devices for organization
export const listByOrganization = query({
    args: { organizationId: v.id("organizations") },
    handler: async (ctx, args) => {
        return await ctx.db
            .query("devices")
            .withIndex("organization", (q) => q.eq("organizationId", args.organizationId))
            .filter((q) => q.eq(q.field("isActive"), true))
            .collect();
    },
});

// List devices for branch
export const listByBranch = query({
    args: { branchId: v.id("branches") },
    handler: async (ctx, args) => {
        return await ctx.db
            .query("devices")
            .withIndex("branch", (q) => q.eq("branchId", args.branchId))
            .filter((q) => q.eq(q.field("isActive"), true))
            .collect();
    },
});

// Deactivate device
export const deactivate = mutation({
    args: { id: v.id("devices") },
    handler: async (ctx, args) => {
        await ctx.db.patch(args.id, { isActive: false });
    },
});
