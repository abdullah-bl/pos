import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

// ============================================
// QUERIES
// ============================================

// Get branches for organization
export const list = query({
    args: { organizationId: v.id("organizations") },
    handler: async (ctx, args) => {
        return await ctx.db
            .query("branches")
            .withIndex("organization", (q) => q.eq("organizationId", args.organizationId))
            .filter((q) => q.eq(q.field("isActive"), true))
            .collect();
    },
});

// Get branch by ID
export const get = query({
    args: { id: v.id("branches") },
    handler: async (ctx, args) => {
        return await ctx.db.get(args.id);
    }
});

// Get branch stats
export const stats = query({
    args: { branchId: v.id("branches") },
    handler: async (ctx, args) => {
        const today = new Date();
        today.setHours(0, 0, 0);
        const startOfDay = today.getTime();
        const endOfDay = startOfDay + 86400000;

        const orders = await ctx.db
            .query("orders")
            .withIndex("branch", (q) => q.eq("branchId", args.branchId))
            .filter((q) => 
                q.and(
                    q.gte(q.field("createdAt"), startOfDay),
                    q.lt(q.field("completedAt"), endOfDay)
                )
            )
            .collect();

        const completed = orders.filter(o => o.status === "completed");
        const totalRevenue = completed.reduce((sum, o) => sum + o.total, 0);
        const averageOrder = completed.length > 0 ? Math.round(totalRevenue / completed.length) : 0;

        return {
            totalOrders: orders.length,
            completedOrders: completed.length,
            totalRevenue,
            averageOrder,
            pending: orders.filter(o => o.status === "pending").length,
            preparing: orders.filter(o => o.status === "preparing").length,
            ready: orders.filter(o => o.status === "ready").length,
        };
    };
});

/**
 * Get branch for device types
 */
export const listByOrganization = query({
    args: { organizationId: v.id("organizations") },
    handler: async (ctx, args) => {
        const devices = await ctx.db
            .query("devices")
            .withIndex("organization", (q) => q.eq("organizationId", args.organizationId))
            .filter((q) => q.eq(q.field("isActive"), true))
            .collect();

        return devices;
    },
});

// Get devices for branch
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

// Get device by ID
export const get = query({
    args: { id: v.id("devices") },
    handler: async (ctx, args) => {
        return await ctx.db.get(args.id);
    }
});

// Get device by hardware ID
export const getByDeviceId = query({
    args: { deviceId: v.string() },
    handler: async (ctx, args) => {
        return await ctx.db
            .query("devices")
            .withIndex("deviceId", (q) => q.eq("deviceId", args.deviceId))
            .first();
    },
});

// Check if device needs setup
export const needsSetup = query({
    args: { deviceId: v.string() },
    handler: async (ctx, args) => {
        const device = await ctx.db
            .query("devices")
            .withIndex("deviceId", (q) => q.eq("deviceId", args.deviceId))
            .first();

        if (!device) return true;
        if (!device.branchId) return true;
        if (device.requirePin && !device.pinHash) return true;

        return { 
            needsSetup: !device.registered,
            needsPin: false,
            branch: device.branchId,
            type: device.type,
            name: device.name,
        };
    }
});

// Create new branch
export const create = mutation({
    args: {
        organizationId: v.id("organizations"),
        name: v.string(),
        address: v.optional(v.string()),
        city: v.optional(v.string()),
        country: v.optional(v.string()),
        enableDineIn: v.boolean(),
        enableWalkIn: v.boolean(),
        enableDriveThrough: v.boolean(),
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

        const staff = await ctx.db
            .query("staff")
            .withIndex("user_organization", (q) => 
                q.eq("userId", user._id).eq("organizationId", args.organizationId)
            )
            .first()

        if (!staff || (staff.role !== "owner" && staff.role !== "manager")) {
            throw new Error("Only owners and managers can create branches");
        }

        // Get organization for slug
        const org = await ctx.db.get(args.organizationId);
        if (!org) throw new Error("Organization not found");

        // Generate unique slug
        const baseSlug = `${org.slug}-${generateSlug(args.name)}`;
        let slug = baseSlug;
        let counter = 1;

        while (true) {
            const existing = await ctx.db
                .query("branches")
                .withIndex("slug", (q) => q.eq("slug", slug))
                .first();
            
            if (!existing) break;
            slug = `${baseSlug}-${counter}`;
            counter++;
        }

        const branchId = await ctx.db.insert("branches", {
            organizationId: args.organizationId,
            name: args.name,
            slug,
            address: args.address,
            city: args.city,
            country: args.country,
            enableDineIn: args.enableDineIn,
            enableWalkIn: args.enableWalkIn,
            enableDriveThrough: args.enableDriveThrough,
            isActive: true,
            createdAt: Date.now(),
        })

        return branchId
    },
});

/**
 * Update branch
 */
export const update = mutation({
    args: {
        id: v.id("branches"),
        name: v.optional(v.string()),
        address: v.optional(v.string()),
        city: v.optional(v.string()),
        country: v.optional(v.string()),
        enableDineIn: v.optional(v.boolean()),
        enableWalkIn: v.optional(v.boolean()),
        enableDriveThrough: v.optional(v.boolean()),
        isActive: v.optional(v.boolean()),
    },
    handler: async (ctx, args) => {
        const { id, ...updates } = args;
        
        const branch = await ctx.db.get(id);
        if (!branch) throw new Error("Branch not found");

        // Verify permission
        const identity = await ctx.auth.getUserIdentity();
        if (!identity) throw new Error("Not authenticated");

        const user = await ctx.db
            .query("users")
            .withIndex("clerkId", (q) => q.eq("clerkId", identity.subject))
            .first()

        if (!user) throw new Error("User not found");

        const staff = await ctx.db
            .query("staff")
            .withIndex("user_organization", (q) => 
                q.eq("userId", user._id).eq("organizationId", branch.organizationId)
            )
            .first();

        if (!staff || (staff.role !== "owner" && staff.role !== "manager")) {
            throw new Error("Unauthorized");
        }

        await ctx.db.patch(id, {
            ...updates,
            updatedAt: Date.now(),
        })
    },
});

/**
 * Delete branch (soft delete)
 */
export const deactivate = mutation({
    args: { id: v.id("branches") },
    handler: async (ctx, args) => {
        const branch = await ctx.db.get(args.id);
        if (!branch) throw new Error("Branch not found");

        // Verify permission
        const identity = await ctx.auth.getUserIdentity();
        if (!identity) throw new Error("Not authenticated");

        const user = await ctx.db
            .query("users")
            .withIndex("clerkId", (q) => q.eq("clerkId", identity.subject))
            .first()

        if (!user) throw new Error("User not found");

        const staff = await ctx.db
            .query("staff")
            .withIndex("user_organization", (q) => 
                q.eq("userId", user._id).eq("organizationId", branch.organizationId)
            )
            .first()

        if (!staff || staff.role !== "owner") {
            throw new Error("Only owners can deactivate branches");
        }

        // Check if it's the last branch
        const branches = await ctx.db
            .query("branches")
            .withIndex("organization", (q) => q.eq("organizationId", branch.organizationId))
            .filter((q) => q.eq(q.field("isActive"), true))
            .collect()

        if (branches.length <= 1) {
            throw new Error("Cannot deactivate the last branch");
        }

        await ctx.db.patch(args.id, {
            isActive: false,
            updatedAt: Date.now(),
        })
    },
});