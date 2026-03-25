import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { generateSlug } from "./lib/slugs";

// ============================================
// QUERIES
// ============================================

/**
 * Get categories for branch
 */
export const listCategories = query({
    args: { branchId: v.id("branches") },
    handler: async (ctx, args) => {
        return await ctx.db
            .query("categories")
            .withIndex("branch_sort", (q) => q.eq("branchId", args.branchId))
            .filter((q) => q.eq(q.field("isActive"), true))
            .order("asc")
            .collect();
    },
});

/**
 * Get products for branch
 */
export const listProducts = query({
    args: {
        branchId: v.id("branches"),
        categoryId: v.optional(v.id("categories")),
        availableOnly: v.optional(v.boolean()),
    },
    handler: async (ctx, args) => {
        if (args.categoryId) {
            return await ctx.db
                .query("products")
                .withIndex("branch_category", (q) => 
                    q.eq("branchId", args.branchId).eq("categoryId", args.categoryId)
                )
                .filter((q) => 
                    args.availableOnly 
                        ? q.eq(q.field("isAvailable"), true)
                        : true
                )
                .collect();
        }

        return await ctx.db
            .query("products")
            .withIndex("branch", (q) => q.eq("branchId", args.branchId))
            .filter((q) => 
                args.availableOnly 
                    ? q.eq(q.field("isAvailable"), true)
                    : true
            )
            .collect();
    },
});

/**
 * Search products
 */
export const search = query({
    args: {
        branchId: v.id("branches"),
        query: v.string(),
    },
    handler: async (ctx, args) => {
        return await ctx.db
            .query("products")
            .withSearchIndex("search", (q) => 
                q.search("name", args.query)
                    .eq("branchId", args.branchId)
                    .eq("isAvailable", true)
            )
            .take(20);
    },
});

/**
 * Get low stock products
 */
export const lowStock = query({
    args: { branchId: v.id("branches") },
    handler: async (ctx, args) => {
        const products = await ctx.db
            .query("products")
            .withIndex("branch", (q) => q.eq("branchId", args.branchId))
            .filter((q) => 
                q.and(
                    q.eq(q.field("trackStock"), true),
                    q.eq(q.field("isActive"), true)
                )
            )
            .collect();

        return products.filter(p => {
            if (p.stock === undefined || p.lowStockThreshold === undefined) return false;
            return p.stock <= p.lowStockThreshold;
        });
    },
});

// ============================================
// MUTATIONS
// ============================================

/**
 * Create category
 */
export const createCategory = mutation({
    args: {
        branchId: v.id("branches"),
        name: v.string(),
        description: v.optional(v.string()),
        image: v.optional(v.string()),
    },
    handler: async (ctx, args) => {
        // Get current max sort order
        const categories = await ctx.db
            .query("categories")
            .withIndex("branch", (q) => q.eq("branchId", args.branchId))
            .collect();

        const maxSort = Math.max(0, ...categories.map(c => c.sortOrder));

        return await ctx.db.insert("categories", {
            branchId: args.branchId,
            name: args.name,
            slug: generateSlug(args.name),
            description: args.description,
            image: args.image,
            sortOrder: maxSort + 1,
            isActive: true,
        });
    },
});

/**
 * Update category
 */
export const updateCategory = mutation({
    args: {
        id: v.id("categories"),
        name: v.optional(v.string()),
        description: v.optional(v.string()),
        image: v.optional(v.string()),
        sortOrder: v.optional(v.number()),
        isActive: v.optional(v.boolean()),
    },
    handler: async (ctx, args) => {
        const { id, ...updates } = args;
        await ctx.db.patch(id, updates);
    },
});

/**
 * Create product
 */
export const createProduct = mutation({
    args: {
        branchId: v.id("branches"),
        categoryId: v.optional(v.id("categories")),
        name: v.string(),
        description: v.optional(v.string()),
        image: v.optional(v.string()),
        price: v.number(),
        cost: v.optional(v.number()),
        trackStock: v.boolean(),
        stock: v.optional(v.number()),
        lowStockThreshold: v.optional(v.number()),
        sku: v.optional(v.string()),
        barcode: v.optional(v.string()),
        preparationTime: v.optional(v.number()),
        modifiers: v.optional(v.array(v.object({
            id: v.string(),
            name: v.string(),
            required: v.boolean(),
            multiSelect: v.boolean(),
            options: v.array(v.object({
                id: v.string(),
                name: v.string(),
                price: v.number(),
            })),
        }))),
    },
    handler: async (ctx, args) => {
        // Check for duplicate SKU/barcode
        if (args.sku) {
            const existing = await ctx.db
                .query("products")
                .withIndex("sku", (q) => q.eq("sku", args.sku))
                .first();
            if (existing) throw new Error("SKU already exists");
        }

        if (args.barcode) {
            const existing = await ctx.db
                .query("products")
                .withIndex("barcode", (q) => q.eq("barcode", args.barcode))
                .first();
            if (existing) throw new Error("Barcode already exists");
        }

        return await ctx.db.insert("products", {
            branchId: args.branchId,
            categoryId: args.categoryId,
            name: args.name,
            slug: generateSlug(args.name),
            description: args.description,
            image: args.image,
            price: args.price,
            cost: args.cost,
            trackStock: args.trackStock,
            stock: args.stock,
            lowStockThreshold: args.lowStockThreshold,
            sku: args.sku,
            barcode: args.barcode,
            preparationTime: args.preparationTime,
            modifiers: args.modifiers,
            isAvailable: true,
            isActive: true,
            createdAt: Date.now(),
        });
    },
});

/**
 * Update product
 */
export const updateProduct = mutation({
    args: {
        id: v.id("products"),
        name: v.optional(v.string()),
        categoryId: v.optional(v.id("categories")),
        description: v.optional(v.string()),
        image: v.optional(v.string()),
        price: v.optional(v.number()),
        cost: v.optional(v.number()),
        isAvailable: v.optional(v.boolean()),
        trackStock: v.optional(v.boolean()),
        stock: v.optional(v.number()),
        lowStockThreshold: v.optional(v.number()),
        preparationTime: v.optional(v.number()),
        modifiers: v.optional(v.array(v.object({
            id: v.string(),
            name: v.string(),
            required: v.boolean(),
            multiSelect: v.boolean(),
            options: v.array(v.object({
                id: v.string(),
                name: v.string(),
                price: v.number(),
            })),
        }))),
    },
    handler: async (ctx, args) => {
        const { id, ...updates } = args;
        await ctx.db.patch(id, {
            ...updates,
            updatedAt: Date.now(),
        });
    },
});

/**
 * Adjust stock
 */
export const adjustStock = mutation({
    args: {
        productId: v.id("products"),
        adjustment: v.number(), // Can be negative
        reason: v.optional(v.string()),
    },
    handler: async (ctx, args) => {
        const product = await ctx.db.get(args.productId);
        if (!product) throw new Error("Product not found");

        if (!product.trackStock) {
            throw new Error("Product is not tracking stock");
        }

        const newStock = (product.stock ?? 0) + args.adjustment;
        if (newStock < 0) {
            throw new Error("Insufficient stock");
        }

        await ctx.db.patch(args.productId, {
            stock: newStock,
            updatedAt: Date.now(),
        });

        return { newStock };
    },
});

/**
 * Delete product (soft delete)
 */
export const deleteProduct = mutation({
    args: { id: v.id("products") },
    handler: async (ctx, args) => {
        await ctx.db.patch(args.id, {
            isActive: false,
            updatedAt: Date.now(),
        });
    },
});
