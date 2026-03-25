import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({

    // Users table - stores Clerk user IDs and app-specific data
    // Clerk handles authentication, we store additional user profile data
    users: defineTable({
        clerkId: v.string(), // Clerk user ID
        name: v.optional(v.string()),
        image: v.optional(v.string()),
        email: v.optional(v.string()),
        emailVerified: v.optional(v.boolean()),
        phone: v.optional(v.string()),
        phoneVerified: v.optional(v.boolean()),
        role: v.optional(v.union(
            v.literal("customer"),
            v.literal("merchant"),
            v.literal("admin")
        )),
        isEnabled: v.optional(v.boolean()),
        isDeleted: v.optional(v.boolean()),
        banned: v.optional(v.boolean()),
        bannedReason: v.optional(v.string()),
        banExpires: v.optional(v.number()),
        lastSignInAt: v.optional(v.number()),
        createdAt: v.optional(v.number()),
    }).index("clerkId", ["clerkId"])
        .index("email", ["email"])
        .index("phone", ["phone"]),

    merchants: defineTable({
        userId: v.id("users"),
        businessName: v.string(),
        status: v.union(
            v.literal("active"),
            v.literal("pending"),
            v.literal("suspended"),
            v.literal("rejected")
        ),
        contactPhone: v.optional(v.string()),
        taxId: v.optional(v.string()),
        updatedAt: v.optional(v.number()),
        isVerified: v.optional(v.boolean()),
        isEnabled: v.optional(v.boolean()),
        isDeleted: v.optional(v.boolean()),
    }).index("by_user", ["userId"]),

    restaurants: defineTable({
        name: v.string(),
        description: v.optional(v.string()),
        location: v.string(),
        cuisine: v.optional(v.string()),
        category: v.optional(v.string()),
        rating: v.optional(v.number()),
        imageUrl: v.optional(v.string()),
        waitlistActive: v.boolean(),
        ownerId: v.id("users"),
        merchantId: v.optional(v.id("merchants")),
        isVerified: v.boolean(),
        slug: v.optional(v.string()),
        isInTopList: v.optional(v.boolean()),
        updatedAt: v.optional(v.number()),
        // POS specific fields
        currency: v.optional(v.string()), // USD, EUR, etc.
        taxRate: v.optional(v.number()), // Tax percentage
        serviceChargeRate: v.optional(v.number()), // Service charge percentage
        enableQROrdering: v.optional(v.boolean()),
        enableWalkIn: v.optional(v.boolean()),
        enableDriveThrough: v.optional(v.boolean()),
    }).index("by_owner", ["ownerId"])
        .index("by_merchant", ["merchantId"])
        .index("by_is_in_top_list", ["isInTopList"])
        .index("by_slug", ["slug"])
        .searchIndex("by_name", {
            searchField: 'name',
        }),

    // Table management for POS
    tables: defineTable({
        restaurantId: v.id("restaurants"),
        slug: v.optional(v.string()),
        number: v.string(), // Table number/name
        qrCode: v.optional(v.string()), // QR code URL/data
        isOutdoor: v.optional(v.boolean()),
        capacity: v.number(),
        status: v.union(
            v.literal("available"),
            v.literal("occupied"),
            v.literal("reserved"),
            v.literal("cleaning")
        ),
        section: v.optional(v.string()), // Bar, Patio, Main, etc.
    }).index("by_restaurant", ["restaurantId"])
        .index("by_is_outdoor", ["isOutdoor"])
        .index("by_qr_code", ["qrCode"]),

    reservations: defineTable({
        restaurantId: v.id("restaurants"),
        userId: v.optional(v.id("users")),
        guestName: v.string(),
        guestPhone: v.string(),
        partySize: v.number(),
        time: v.number(),
        status: v.union(
            v.literal("confirmed"),
            v.literal("pending"),
            v.literal("cancelled"),
            v.literal("checked_in")
        ),
    })
        .index("by_restaurant", ["restaurantId"])
        .index("by_user", ["userId"])
        .index("by_restaurant_time", ["restaurantId", "time"]),

    waitlist: defineTable({
        restaurantId: v.id("restaurants"),
        userId: v.optional(v.id("users")),
        guestName: v.string(),
        guestPhone: v.string(),
        partySize: v.number(),
        timeJoined: v.number(),
        status: v.union(
            v.literal("waiting"),
            v.literal("notified"),
            v.literal("seated"),
            v.literal("cancelled"),
            v.literal("no_show")
        ),
    })
        .index("by_restaurant", ["restaurantId"])
        .index("by_user", ["userId"])
        .index("by_restaurant_status", ["restaurantId", "status"]),

    // POS System Tables
    
    // Categories for menu items
    categories: defineTable({
        restaurantId: v.id("restaurants"),
        name: v.string(),
        description: v.optional(v.string()),
        sortOrder: v.optional(v.number()),
        isActive: v.optional(v.boolean()),
        imageUrl: v.optional(v.string()),
    }).index("by_restaurant", ["restaurantId"])
        .index("by_restaurant_active", ["restaurantId", "isActive"]),

    // Products/Menu Items
    products: defineTable({
        restaurantId: v.id("restaurants"),
        categoryId: v.optional(v.id("categories")),
        name: v.string(),
        description: v.optional(v.string()),
        price: v.number(), // Price in cents/smallest currency unit
        cost: v.optional(v.number()), // Cost for profit calculation
        imageUrl: v.optional(v.string()),
        sku: v.optional(v.string()), // Stock keeping unit
        barcode: v.optional(v.string()),
        isActive: v.optional(v.boolean()),
        isAvailable: v.optional(v.boolean()), // Temporarily unavailable
        trackInventory: v.optional(v.boolean()),
        currentStock: v.optional(v.number()),
        lowStockThreshold: v.optional(v.number()),
        modifiers: v.optional(v.array(v.object({
            name: v.string(),
            required: v.optional(v.boolean()),
            multiSelect: v.optional(v.boolean()),
            options: v.array(v.object({
                name: v.string(),
                price: v.number(),
            })),
        }))),
        allergens: v.optional(v.array(v.string())),
        dietary: v.optional(v.array(v.string())), // vegan, vegetarian, gluten-free, etc.
        preparationTime: v.optional(v.number()), // in minutes
        tags: v.optional(v.array(v.string())),
    }).index("by_restaurant", ["restaurantId"])
        .index("by_restaurant_category", ["restaurantId", "categoryId"])
        .index("by_restaurant_active", ["restaurantId", "isActive"])
        .index("by_sku", ["sku"])
        .index("by_barcode", ["barcode"])
        .searchIndex("by_name", {
            searchField: 'name',
        }),

    // Customer sessions for guest ordering (no registration required)
    customerSessions: defineTable({
        restaurantId: v.id("restaurants"),
        tableId: v.optional(v.id("tables")),
        sessionType: v.union(
            v.literal("table"),
            v.literal("walkin"),
            v.literal("drivethrough")
        ),
        guestName: v.optional(v.string()),
        guestPhone: v.optional(v.string()),
        guestCount: v.optional(v.number()),
        status: v.union(
            v.literal("active"),
            v.literal("completed"),
            v.literal("cancelled")
        ),
        startedAt: v.number(),
        endedAt: v.optional(v.number()),
        deviceId: v.optional(v.string()), // For anonymous tracking
    }).index("by_restaurant", ["restaurantId"])
        .index("by_restaurant_table", ["restaurantId", "tableId"])
        .index("by_restaurant_status", ["restaurantId", "status"])
        .index("by_device", ["deviceId"]),

    // Orders
    orders: defineTable({
        restaurantId: v.id("restaurants"),
        sessionId: v.optional(v.id("customerSessions")),
        tableId: v.optional(v.id("tables")),
        userId: v.optional(v.id("users")), // For registered customers
        orderType: v.union(
            v.literal("dine_in"),
            v.literal("takeaway"),
            v.literal("delivery"),
            v.literal("walkin"),
            v.literal("drivethrough")
        ),
        status: v.union(
            v.literal("pending"),
            v.literal("confirmed"),
            v.literal("preparing"),
            v.literal("ready"),
            v.literal("served"),
            v.literal("completed"),
            v.literal("cancelled"),
            v.literal("refunded")
        ),
        paymentStatus: v.union(
            v.literal("pending"),
            v.literal("paid"),
            v.literal("partial"),
            v.literal("failed"),
            v.literal("refunded")
        ),
        guestName: v.optional(v.string()),
        guestPhone: v.optional(v.string()),
        guestCount: v.optional(v.number()),
        // Pricing
        subtotal: v.number(),
        taxAmount: v.number(),
        serviceCharge: v.optional(v.number()),
        discountAmount: v.optional(v.number()),
        total: v.number(),
        tip: v.optional(v.number()),
        // Timestamps
        createdAt: v.number(),
        updatedAt: v.number(),
        completedAt: v.optional(v.number()),
        // Notes
        customerNote: v.optional(v.string()),
        staffNote: v.optional(v.string()),
        // Source
        source: v.union(
            v.literal("web_qr"),
            v.literal("merchant_app"),
            v.literal("pos_terminal"),
            v.literal("phone")
        ),
    }).index("by_restaurant", ["restaurantId"])
        .index("by_restaurant_status", ["restaurantId", "status"])
        .index("by_restaurant_payment", ["restaurantId", "paymentStatus"])
        .index("by_restaurant_created", ["restaurantId", "createdAt"])
        .index("by_session", ["sessionId"])
        .index("by_table", ["tableId"])
        .index("by_user", ["userId"]),

    // Order Items
    orderItems: defineTable({
        orderId: v.id("orders"),
        productId: v.id("products"),
        quantity: v.number(),
        unitPrice: v.number(),
        totalPrice: v.number(),
        modifiers: v.optional(v.array(v.object({
            name: v.string(),
            option: v.string(),
            price: v.number(),
        }))),
        specialInstructions: v.optional(v.string()),
        status: v.union(
            v.literal("pending"),
            v.literal("preparing"),
            v.literal("ready"),
            v.literal("served"),
            v.literal("cancelled")
        ),
    }).index("by_order", ["orderId"])
        .index("by_order_status", ["orderId", "status"])
        .index("by_product", ["productId"]),

    // Payments
    payments: defineTable({
        orderId: v.id("orders"),
        amount: v.number(),
        method: v.union(
            v.literal("cash"),
            v.literal("card"),
            v.literal("apple_pay"),
            v.literal("google_pay"),
            v.literal("stripe"),
            v.literal("paypal"),
            v.literal("other")
        ),
        status: v.union(
            v.literal("pending"),
            v.literal("processing"),
            v.literal("completed"),
            v.literal("failed"),
            v.literal("refunded"),
            v.literal("partially_refunded")
        ),
        transactionId: v.optional(v.string()),
        processedAt: v.optional(v.number()),
        refundedAt: v.optional(v.number()),
        refundAmount: v.optional(v.number()),
        metadata: v.optional(v.string()),
    }).index("by_order", ["orderId"])
        .index("by_status", ["status"])
        .index("by_transaction", ["transactionId"]),

    // Inventory Transactions
    inventoryTransactions: defineTable({
        restaurantId: v.id("restaurants"),
        productId: v.id("products"),
        type: v.union(
            v.literal("in"),
            v.literal("out"),
            v.literal("adjustment"),
            v.literal("waste"),
            v.literal("return")
        ),
        quantity: v.number(),
        reason: v.optional(v.string()),
        unitCost: v.optional(v.number()),
        performedBy: v.id("users"),
        performedAt: v.number(),
    }).index("by_restaurant", ["restaurantId"])
        .index("by_product", ["productId"])
        .index("by_restaurant_product", ["restaurantId", "productId"])
        .index("by_performed_at", ["performedAt"]),

    // Daily Analytics
    dailyAnalytics: defineTable({
        restaurantId: v.id("restaurants"),
        date: v.string(), // YYYY-MM-DD format
        totalOrders: v.number(),
        totalRevenue: v.number(),
        totalTax: v.number(),
        totalTips: v.number(),
        averageOrderValue: v.number(),
        uniqueCustomers: v.number(),
        itemsSold: v.number(),
        cancelledOrders: v.number(),
        refundedAmount: v.number(),
        peakHour: v.optional(v.string()),
        // Breakdown by order type
        dineInOrders: v.optional(v.number()),
        takeawayOrders: v.optional(v.number()),
        deliveryOrders: v.optional(v.number()),
        walkInOrders: v.optional(v.number()),
        driveThroughOrders: v.optional(v.number()),
    }).index("by_restaurant", ["restaurantId"])
        .index("by_restaurant_date", ["restaurantId", "date"]),

});