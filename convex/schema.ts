import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
    // ============================================
    // USERS & AUTH
    // ============================================
    
    // Users - synced from Clerk (owners/managers only)
    users: defineTable({
        clerkId: v.string(),
        email: v.string(),
        name: v.optional(v.string()),
        phone: v.optional(v.string()),
        image: v.optional(v.string()),
        role: v.optional(v.union(
            v.literal("owner"),
            v.literal("manager")
        )),
        createdAt: v.number(),
        lastSignInAt: v.optional(v.number()),
    })
        .index("clerkId", ["clerkId"])
        .index("email", ["email"]),

    // ============================================
    // ORGANIZATIONS (Multi-tenant)
    // ============================================
    
    organizations: defineTable({
        name: v.string(),
        slug: v.string(),
        ownerId: v.id("users"),
        
        // Business details
        currency: v.string(),
        taxRate: v.number(),
        taxEnabled: v.boolean(),
        
        // Settings
        logo: v.optional(v.string()),
        phone: v.optional(v.string()),
        email: v.optional(v.string()),
        address: v.optional(v.string()),
        
        // Status
        isActive: v.boolean(),
        plan: v.optional(v.union(
            v.literal("free"),
            v.literal("pro"),
            v.literal("enterprise")
        )),
        
        createdAt: v.number(),
        updatedAt: v.optional(v.number()),
    })
        .index("owner", ["ownerId"])
        .index("slug", ["slug"]),

    // ============================================
    // BRANCHES (Locations)
    // ============================================
    
    branches: defineTable({
        organizationId: v.id("organizations"),
        name: v.string(),
        slug: v.string(),
        
        // Location
        address: v.optional(v.string()),
        city: v.optional(v.string()),
        country: v.optional(v.string()),
        
        // Settings
        timezone: v.optional(v.string()),
        
        // Features
        enableDineIn: v.boolean(),
        enableWalkIn: v.boolean(),
        enableDriveThrough: v.boolean(),
        
        // Status
        isActive: v.boolean(),
        
        createdAt: v.number(),
        updatedAt: v.optional(v.number()),
    })
        .index("organization", ["organizationId"])
        .index("organization_active", ["organizationId", "isActive"])
        .index("slug", ["slug"]),

    // ============================================
    // STAFF (PIN-based users)
    // ============================================
    
    staff: defineTable({
        organizationId: v.id("organizations"),
        branchId: v.id("branches"),
        
        // Identity
        name: v.string(),
        role: v.union(
            v.literal("cashier"),
            v.literal("kitchen"),
            v.literal("manager")
        ),
        
        // PIN (plaintext for MVP)
        pin: v.string(),
        
        // Status
        isActive: v.boolean(),
        lastActiveAt: v.optional(v.number()),
        
        // Audit
        createdAt: v.number(),
        createdBy: v.id("users"),
    })
        .index("organization", ["organizationId"])
        .index("branch", ["branchId"])
        .index("branch_active", ["branchId", "isActive"]),

    // ============================================
    // DEVICES (Shared terminals)
    // ============================================
    
    devices: defineTable({
        organizationId: v.id("organizations"),
        branchId: v.id("branches"),
        
        // Device info
        name: v.string(),
        type: v.union(
            v.literal("cashier"),
            v.literal("kitchen"),
            v.literal("display"),
            v.literal("kiosk")
        ),
        
        // Device identity
        deviceId: v.string(), // Hardware ID
        
        // Security
        requirePin: v.boolean(),
        
        // Status
        isActive: v.boolean(),
        isSetup: v.boolean(),
        lastActiveAt: v.optional(v.number()),
        
        // Audit
        registeredAt: v.number(),
        registeredBy: v.id("users"),
    })
        .index("deviceId", ["deviceId"])
        .index("organization", ["organizationId"])
        .index("branch", ["branchId"])
        .index("branch_active", ["branchId", "isActive"]),

    // ============================================
    // SESSIONS (Track active logins)
    // ============================================
    
    sessions: defineTable({
        deviceId: v.id("devices"),
        staffId: v.optional(v.id("staff")), // Null for display/kiosk
        branchId: v.id("branches"),
        
        startedAt: v.number(),
        endedAt: v.optional(v.number()),
        lastActivityAt: v.number(),
    })
        .index("device", ["deviceId"])
        .index("staff", ["staffId"])
        .index("branch", ["branchId"]),

    // ============================================
    // MENU (Products & Categories)
    // ============================================
    
    categories: defineTable({
        branchId: v.id("branches"),
        name: v.string(),
        slug: v.string(),
        description: v.optional(v.string()),
        image: v.optional(v.string()),
        sortOrder: v.number(),
        isActive: v.boolean(),
    })
        .index("branch", ["branchId"])
        .index("branch_active", ["branchId", "isActive"])
        .index("branch_sort", ["branchId", "sortOrder"]),

    products: defineTable({
        branchId: v.id("branches"),
        categoryId: v.optional(v.id("categories")),
        
        // Details
        name: v.string(),
        slug: v.string(),
        description: v.optional(v.string()),
        image: v.optional(v.string()),
        
        // Pricing (in cents)
        price: v.number(),
        cost: v.optional(v.number()),
        
        // Inventory
        trackStock: v.boolean(),
        stock: v.optional(v.number()),
        lowStockThreshold: v.optional(v.number()),
        
        // Extra details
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
        
        // Status
        isAvailable: v.boolean(),
        isActive: v.boolean(),
        
        createdAt: v.number(),
        updatedAt: v.optional(v.number()),
    })
        .index("branch", ["branchId"])
        .index("branch_category", ["branchId", "categoryId"])
        .index("branch_available", ["branchId", "isAvailable"])
        .index("sku", ["sku"])
        .index("barcode", ["barcode"])
        .searchIndex("search", { searchField: "name", filterFields: ["branchId", "isAvailable"] }),

    // ============================================
    // ORDERS
    // ============================================
    
    orders: defineTable({
        organizationId: v.id("organizations"),
        branchId: v.id("branches"),
        
        // Who created it
        staffId: v.id("staff"),
        deviceId: v.id("devices"),
        
        // Order type
        type: v.union(
            v.literal("dine_in"),
            v.literal("walk_in"),
            v.literal("drive_through")
        ),
        tableNumber: v.optional(v.string()),
        
        // Status
        status: v.union(
            v.literal("pending"),
            v.literal("confirmed"),
            v.literal("preparing"),
            v.literal("ready"),
            v.literal("served"),
            v.literal("completed"),
            v.literal("cancelled")
        ),
        
        // Pricing (in cents)
        subtotal: v.number(),
        discountAmount: v.optional(v.number()),
        taxAmount: v.number(),
        total: v.number(),
        
        // Notes
        customerNote: v.optional(v.string()),
        staffNote: v.optional(v.string()),
        
        // Timestamps
        createdAt: v.number(),
        completedAt: v.optional(v.number()),
    })
        .index("organization", ["organizationId"])
        .index("branch", ["branchId"])
        .index("branch_status", ["branchId", "status"])
        .index("branch_created", ["branchId", "createdAt"])
        .index("staff", ["staffId"]),

    orderItems: defineTable({
        orderId: v.id("orders"),
        productId: v.id("products"),
        
        // Details
        name: v.string(),
        quantity: v.number(),
        unitPrice: v.number(),
        totalPrice: v.number(),
        
        // Status
        status: v.union(
            v.literal("pending"),
            v.literal("preparing"),
            v.literal("ready"),
            v.literal("served"),
            v.literal("cancelled")
        ),
        
        note: v.optional(v.string()),
    })
        .index("order", ["orderId"])
        .index("product", ["productId"]),

    // ============================================
    // PAYMENTS
    // ============================================
    
    payments: defineTable({
        orderId: v.id("orders"),
        branchId: v.id("branches"),
        
        // Amount (in cents)
        amount: v.number(),
        
        // Method
        method: v.union(
            v.literal("cash"),
            v.literal("card"),
            v.literal("nfc")
        ),
        
        // Status
        status: v.union(
            v.literal("pending"),
            v.literal("completed"),
            v.literal("failed"),
            v.literal("refunded")
        ),
        
        // Transaction details
        transactionId: v.optional(v.string()),
        
        // Timestamps
        createdAt: v.number(),
        processedAt: v.optional(v.number()),
    })
        .index("order", ["orderId"])
        .index("branch", ["branchId"]),
});
