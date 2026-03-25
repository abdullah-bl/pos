import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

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

// ===== QUERIES =====

export const listCategories = query({
    args: { restaurantId: v.id("restaurants") },
    handler: async (ctx, args) => {
        const user = await getCurrentUser(ctx);
        if (!user) throw new Error("Unauthorized");

        const categories = await ctx.db
            .query("categories")
            .withIndex("by_restaurant", (q) => q.eq("restaurantId", args.restaurantId))
            .filter((q) => q.eq(q.field("isActive"), true))
            .order("asc")
            .take(100);

        return categories;
    },
});

export const listAllCategories = query({
    args: { restaurantId: v.id("restaurants") },
    handler: async (ctx, args) => {
        const user = await getCurrentUser(ctx);
        if (!user) throw new Error("Unauthorized");

        const categories = await ctx.db
            .query("categories")
            .withIndex("by_restaurant", (q) => q.eq("restaurantId", args.restaurantId))
            .order("asc")
            .take(100);

        return categories;
    },
});

export const getCategory = query({
    args: { id: v.id("categories") },
    handler: async (ctx, args) => {
        return await ctx.db.get(args.id);
    },
});

export const listProducts = query({
    args: { 
        restaurantId: v.id("restaurants"),
        categoryId: v.optional(v.id("categories")),
        includeInactive: v.optional(v.boolean()),
    },
    handler: async (ctx, args) => {
        const user = await getCurrentUser(ctx);
        if (!user) throw new Error("Unauthorized");

        let query = ctx.db
            .query("products")
            .withIndex("by_restaurant", (q) => q.eq("restaurantId", args.restaurantId));

        if (args.categoryId) {
            query = ctx.db
                .query("products")
                .withIndex("by_restaurant_category", (q) => 
                    q.eq("restaurantId", args.restaurantId).eq("categoryId", args.categoryId)
                );
        }

        const products = await query.take(200);

        if (!args.includeInactive) {
            return products.filter(p => p.isActive !== false);
        }

        return products;
    },
});

export const getProduct = query({
    args: { id: v.id("products") },
    handler: async (ctx, args) => {
        return await ctx.db.get(args.id);
    },
});

export const searchProducts = query({
    args: { 
        restaurantId: v.id("restaurants"),
        query: v.string(),
    },
    handler: async (ctx, args) => {
        const user = await getCurrentUser(ctx);
        if (!user) throw new Error("Unauthorized");

        const products = await ctx.db
            .query("products")
            .withSearchIndex("by_name", (q) => q.search("name", args.query))
            .filter((q) => q.eq(q.field("restaurantId"), args.restaurantId))
            .take(20);

        return products;
    },
});

export const getLowStockProducts = query({
    args: { restaurantId: v.id("restaurants") },
    handler: async (ctx, args) => {
        const user = await getCurrentUser(ctx);
        if (!user) throw new Error("Unauthorized");

        const products = await ctx.db
            .query("products")
            .withIndex("by_restaurant", (q) => q.eq("restaurantId", args.restaurantId))
            .filter((q) => q.eq(q.field("trackInventory"), true))
            .take(200);

        return products.filter(p => 
            p.currentStock !== undefined && 
            p.lowStockThreshold !== undefined &&
            p.currentStock <= p.lowStockThreshold
        );
    },
});

// ===== MUTATIONS =====

export const createCategory = mutation({
    args: {
        restaurantId: v.id("restaurants"),
        name: v.string(),
        description: v.optional(v.string()),
        sortOrder: v.optional(v.number()),
    },
    handler: async (ctx, args) => {
        const user = await getCurrentUser(ctx);
        if (!user) throw new Error("Unauthorized");

        const categoryId = await ctx.db.insert("categories", {
            restaurantId: args.restaurantId,
            name: args.name,
            description: args.description,
            sortOrder: args.sortOrder ?? 0,
            isActive: true,
        });

        return categoryId;
    },
});

export const updateCategory = mutation({
    args: {
        id: v.id("categories"),
        name: v.optional(v.string()),
        description: v.optional(v.string()),
        sortOrder: v.optional(v.number()),
        isActive: v.optional(v.boolean()),
    },
    handler: async (ctx, args) => {
        const user = await getCurrentUser(ctx);
        if (!user) throw new Error("Unauthorized");

        const { id, ...updates } = args;
        await ctx.db.patch(id, updates);

        return { success: true };
    },
});

export const deleteCategory = mutation({
    args: { id: v.id("categories") },
    handler: async (ctx, args) => {
        const user = await getCurrentUser(ctx);
        if (!user) throw new Error("Unauthorized");

        await ctx.db.delete(args.id);
        return { success: true };
    },
});

export const createProduct = mutation({
    args: {
        restaurantId: v.id("restaurants"),
        categoryId: v.optional(v.id("categories")),
        name: v.string(),
        description: v.optional(v.string()),
        price: v.number(),
        cost: v.optional(v.number()),
        sku: v.optional(v.string()),
        barcode: v.optional(v.string()),
        trackInventory: v.optional(v.boolean()),
        currentStock: v.optional(v.number()),
        lowStockThreshold: v.optional(v.number()),
        preparationTime: v.optional(v.number()),
        allergens: v.optional(v.array(v.string())),
        dietary: v.optional(v.array(v.string())),
        tags: v.optional(v.array(v.string())),
    },
    handler: async (ctx, args) => {
        const user = await getCurrentUser(ctx);
        if (!user) throw new Error("Unauthorized");

        const productId = await ctx.db.insert("products", {
            restaurantId: args.restaurantId,
            categoryId: args.categoryId,
            name: args.name,
            description: args.description,
            price: args.price,
            cost: args.cost,
            sku: args.sku,
            barcode: args.barcode,
            isActive: true,
            isAvailable: true,
            trackInventory: args.trackInventory ?? false,
            currentStock: args.currentStock ?? 0,
            lowStockThreshold: args.lowStockThreshold ?? 0,
            preparationTime: args.preparationTime,
            allergens: args.allergens,
            dietary: args.dietary,
            tags: args.tags,
        });

        return productId;
    },
});

export const updateProduct = mutation({
    args: {
        id: v.id("products"),
        categoryId: v.optional(v.id("categories")),
        name: v.optional(v.string()),
        description: v.optional(v.string()),
        price: v.optional(v.number()),
        cost: v.optional(v.number()),
        sku: v.optional(v.string()),
        barcode: v.optional(v.string()),
        isActive: v.optional(v.boolean()),
        isAvailable: v.optional(v.boolean()),
        trackInventory: v.optional(v.boolean()),
        currentStock: v.optional(v.number()),
        lowStockThreshold: v.optional(v.number()),
        preparationTime: v.optional(v.number()),
        allergens: v.optional(v.array(v.string())),
        dietary: v.optional(v.array(v.string())),
        tags: v.optional(v.array(v.string())),
    },
    handler: async (ctx, args) => {
        const user = await getCurrentUser(ctx);
        if (!user) throw new Error("Unauthorized");

        const { id, ...updates } = args;
        await ctx.db.patch(id, updates);

        return { success: true };
    },
});

export const deleteProduct = mutation({
    args: { id: v.id("products") },
    handler: async (ctx, args) => {
        const user = await getCurrentUser(ctx);
        if (!user) throw new Error("Unauthorized");

        await ctx.db.delete(args.id);
        return { success: true };
    },
});

export const updateStock = mutation({
    args: {
        productId: v.id("products"),
        quantity: v.number(),
        reason: v.optional(v.string()),
    },
    handler: async (ctx, args) => {
        const user = await getCurrentUser(ctx);
        if (!user) throw new Error("Unauthorized");

        const product = await ctx.db.get(args.productId);
        if (!product) throw new Error("Product not found");

        const newStock = (product.currentStock ?? 0) + args.quantity;
        
        await ctx.db.patch(args.productId, {
            currentStock: newStock,
        });

        // Record transaction
        await ctx.db.insert("inventoryTransactions", {
            restaurantId: product.restaurantId,
            productId: args.productId,
            type: args.quantity > 0 ? "in" : "out",
            quantity: Math.abs(args.quantity),
            reason: args.reason,
            performedBy: user._id,
            performedAt: Date.now(),
        });

        return { success: true, newStock };
    },
});

export const adjustStock = mutation({
    args: {
        productId: v.id("products"),
        newQuantity: v.number(),
        reason: v.string(),
    },
    handler: async (ctx, args) => {
        const user = await getCurrentUser(ctx);
        if (!user) throw new Error("Unauthorized");

        const product = await ctx.db.get(args.productId);
        if (!product) throw new Error("Product not found");

        const oldStock = product.currentStock ?? 0;
        
        await ctx.db.patch(args.productId, {
            currentStock: args.newQuantity,
        });

        // Record transaction
        await ctx.db.insert("inventoryTransactions", {
            restaurantId: product.restaurantId,
            productId: args.productId,
            type: "adjustment",
            quantity: args.newQuantity,
            reason: args.reason,
            performedBy: user._id,
            performedAt: Date.now(),
        });

        return { success: true, oldStock, newStock: args.newQuantity };
    },
});
