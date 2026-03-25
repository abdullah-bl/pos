# TinyPOS - Full Stack Paperless POS System

A modern, full-stack Point of Sale system built with Expo and Convex. One codebase for merchant mobile app and customer web ordering.

## Architecture

### Tech Stack
- **Frontend**: Expo (React Native + Web)
- **Backend**: Convex (real-time database & functions)
- **Auth**: Convex Auth (passwordless phone/email)
- **State**: Zustand for client state
- **Styling**: Tailwind CSS (web) / Native styling (mobile)

### Project Structure
```
app/
├── (app)/                    # Protected merchant routes
│   ├── (merchant)/          # Merchant mobile app
│   │   ├── (tabs)/          # Tab navigation
│   │   │   ├── index.tsx    # Dashboard
│   │   │   ├── orders.tsx   # Order management
│   │   │   ├── products.tsx # Menu/Inventory
│   │   │   ├── tables.tsx   # Table management
│   │   │   └── settings.tsx # Settings
│   │   └── onboarding/      # Merchant onboarding
│   └── (guest)/             # Customer mobile app (optional)
├── (order)/                 # Customer web ordering
│   └── [...slug].tsx        # QR code order entry
├── (auth)/                  # Authentication routes
└── index.web.tsx           # Web landing page

convex/
├── schema.ts               # Database schema
├── products.ts             # Product & category functions
├── orders.ts               # Order management
├── tables.ts               # Table management
├── analytics.ts            # Analytics & reporting
└── _generated/             # Auto-generated types

stores/
├── order-store.ts          # Customer cart & session
└── auth-flow-store.ts      # Auth state
```

## Features

### Merchant Mobile App
- **Dashboard**: Real-time stats, active orders, quick actions
- **Order Management**: View, filter, and update order status
- **Menu Management**: Products, categories, pricing, inventory tracking
- **Table Management**: QR code generation, status tracking
- **Analytics**: Sales reports, top products, hourly breakdowns

### Customer Web Experience
- **No Registration Required**: Guests can order immediately
- **QR Code Ordering**: Scan table QR codes to access menu
- **Menu Browsing**: Category-based navigation with dietary info
- **Cart Management**: Add items, modifiers, special instructions
- **Order Tracking**: Real-time status updates

### Order Types Supported
- Table ordering (dine-in)
- Walk-in ordering
- Drive-through ordering
- Takeaway (future)
- Delivery (future)

## Database Schema

### Core Tables
- `users` - Authentication & roles
- `merchants` - Business profiles
- `restaurants` - Restaurant details & settings
- `tables` - Table management with QR codes
- `categories` - Menu categories
- `products` - Menu items with inventory tracking
- `customerSessions` - Guest ordering sessions
- `orders` - Order records
- `orderItems` - Line items
- `payments` - Payment transactions
- `inventoryTransactions` - Stock movements
- `dailyAnalytics` - Aggregated daily stats

## Key Convex Functions

### Products
- `listCategories`, `listProducts` - Browse menu
- `createProduct`, `updateProduct` - Manage items
- `updateStock`, `adjustStock` - Inventory control
- `getLowStockProducts` - Alerts

### Orders
- `createOrder` - Place order (guest or registered)
- `listOrders`, `getActiveOrders` - View orders
- `updateOrderStatus` - Status workflow
- `createSession` - Start guest session
- `getMenu`, `getTableByQR` - Customer queries

### Tables
- `createTable`, `updateTable` - Manage tables
- `regenerateQRCode` - Create new QR codes
- `updateTableStatus` - Availability tracking

### Analytics
- `getTodayStats` - Daily dashboard
- `getSalesByHour` - Hourly patterns
- `getTopProducts` - Popular items
- `getRevenueByCategory` - Category performance

## Customer Flow

1. **Scan QR Code**: Customer scans table QR code
2. **Enter Details**: Optional name input
3. **Browse Menu**: Category-based navigation
4. **Add to Cart**: Select items & modifiers
5. **Place Order**: Confirm and pay
6. **Track Status**: Real-time order updates

## Merchant Flow

1. **Create Account**: Sign up as merchant
2. **Setup Restaurant**: Add business details
3. **Configure Menu**: Add categories and products
4. **Setup Tables**: Generate QR codes
5. **Manage Orders**: Accept and fulfill orders
6. **Track Analytics**: Monitor performance

## Getting Started

### Prerequisites
- Node.js 18+
- Expo CLI
- Convex account

### Installation

```bash
# Install dependencies
npm install

# Setup Convex
npx convex dev

# Run mobile app
npx expo start

# Run web version
npx expo start --web
```

### Environment Variables
```
CONVEX_DEPLOYMENT=your-deployment-url
```

## Best Practices Implemented

1. **Type Safety**: Full TypeScript with Convex generated types
2. **Real-time**: Convex subscriptions for live updates
3. **Mobile-first**: Native iOS/Android UI with web fallback
4. **Offline-ready**: Convex local cache
5. **Security**: Row-level security via auth checks
6. **Scalability**: Efficient indexes and pagination
7. **UX**: Native navigation, gestures, animations

## Future Enhancements

- [ ] Payment integration (Stripe, Square)
- [ ] Kitchen display system
- [ ] Reservation system
- [ ] Loyalty program
- [ ] Multi-location support
- [ ] Staff management
- [ ] Advanced analytics
- [ ] Inventory alerts
- [ ] Supplier management

## License

MIT
