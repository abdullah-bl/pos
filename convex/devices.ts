import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

// ============================================
// DEVICES
// ============================================

// Register a new device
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

        // Generate device ID
        const deviceId = `device_${Date.now()}_${Math.random().toString(36).substring(2, 15)}`;

        const now = Date.now();

        const device = await ctx.db.insert("devices", {
            organizationId: args.organizationId,
            branchId: args.branchId,
            name: args.name,
            type: args.type,
            deviceId,
            requirePin: args.requirePin,
            isActive: true,
            isSetup: true,
            registeredAt: now,
            registeredBy: user._id,
        });

        return { deviceId, device };
    },
});

// Get device by hardware ID
export const getByDeviceId = query({
    args: { deviceId: v.string() },
    handler: async (ctx, args) => {
        const device = await ctx.db
            .query("devices")
            .withIndex("deviceId", (q) => q.eq("deviceId", args.deviceId))
            .first();

        if (!device) return null;

        // Get branch details
        const branch = await ctx.db.get(device.branchId);
        const organization = await ctx.db.get(device.organizationId);

        return {
            ...device,
            branch,
            organization,
        };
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
        const devices = await ctx.db
            .query("devices")
            .withIndex("branch", (q) => q.eq("branchId", args.branchId))
            .filter((q) => q.eq(q.field("isActive"), true))
            .collect();

        return devices;
    },
});

// Update device
export const update = mutation({
    args: {
        id: v.id("devices"),
        name: v.optional(v.string()),
        requirePin: v.optional(v.boolean()),
        isActive: v.optional(v.boolean()),
    },
    handler: async (ctx, args) => {
        const { id, ...updates } = args;
        
        const device = await ctx.db.get(id);
        if (!device) throw new Error("Device not found");

        // Verify permission
        const identity = await ctx.auth.getUserIdentity();
        if (!identity) throw new Error("Not authenticated");

        const user = await ctx.db
            .query("users")
            .withIndex("clerkId", (q) => q.eq("clerkId", identity.subject))
            .first();

        if (!user) throw new Error("User not found");

        const staff = await ctx.db
            .query("staff")
            .withIndex("organization", (q) => q.eq("organizationId", device.organizationId))
            .filter((q) => q.eq(q.field("userId"), user._id))
            .first();

        if (!staff || (staff.role !== "owner" && staff.role !== "manager")) {
            throw new Error("Unauthorized");
        }

        await ctx.db.patch(id, updates);
    },
});

// Deactivate device
export const deactivate = mutation({
    args: { id: v.id("devices") },
    handler: async (ctx, args) => {
        const device = await ctx.db.get(args.id);
        if (!device) throw new Error("Device not found");

        // Verify permission
        const identity = await ctx.auth.getUserIdentity();
        if (!identity) throw new Error("Not authenticated");

        const user = await ctx.db
            .query("users")
            .withIndex("clerkId", (q) => q.eq("clerkId", identity.subject))
            .first();

        if (!user) throw new Error("User not found");

        const staff = await ctx.db
            .query("staff")
            .withIndex("organization", (q) => q.eq("organizationId", device.organizationId))
            .filter((q) => q.eq(q.field("userId"), user._id))
            .first();

        if (!staff || staff.role !== "owner") {
            throw new Error("Only owners can deactivate devices");
        }

        await ctx.db.patch(args.id, { isActive: false });
    },
});

// ============================================
// SESSIONS
// ============================================

// Start session
export const startSession = mutation({
    args: {
        deviceId: v.id("devices"),
        staffId: v.id("staff"),
    },
    handler: async (ctx, args) => {
        const device = await ctx.db.get(args.deviceId);
        if (!device) throw new Error("Device not found");

        const staff = await ctx.db.get(args.staffId);
        if (!staff) throw new Error("Staff not found");

        const now = Date.now();

        const sessionId = await ctx.db.insert("sessions", {
            deviceId: args.deviceId,
            staffId: args.staffId,
            branchId: device.branchId,
            startedAt: now,
            lastActivityAt: now,
        });

        // Update last active
        await ctx.db.patch(args.staffId, { lastActiveAt: now });
        await ctx.db.patch(args.deviceId, { lastActiveAt: now });

        return sessionId;
    },
});

// End session
export const endSession = mutation({
    args: { sessionId: v.id("sessions") },
    handler: async (ctx, args) => {
        await ctx.db.patch(args.sessionId, {
            endedAt: Date.now(),
        });
    },
});

// Update session activity
export const updateActivity = mutation({
    args: { sessionId: v.id("sessions") },
    handler: async (ctx, args) => {
        await ctx.db.patch(args.sessionId, {
            lastActivityAt: Date.now(),
        });
    },
});
