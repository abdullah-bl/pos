# TinyPOS

Minimal multi-tenant POS system. One app, multiple roles.

## Roles

| Role | Purpose |
|------|---------|
| **Owner** | Manage branches, staff, products, view analytics |
| **Cashier** | Take orders, accept payments |
| **Kitchen** | View orders, update item status |
| **Kiosk** | Self-service ordering mode |
| **Display** | Customer-facing order status screen |

## Stack

- **Frontend:** Expo 55 (React Native + Web)
- **Backend:** Convex (real-time database)
- **Auth:** Clerk
- **State:** Zustand
- **Styling:** Uniwind (Tailwind v4)

## Schema (9 tables)

```
users           → Clerk auth + profile
organizations   → Multi-tenant businesses
branches        → Locations under org
staff           → User + branch + role
categories      → Menu categories
products        → Menu items
orders          → Orders
orderItems      → Line items
payments        → NFC/cash/card transactions
```

## Getting Started

```bash
# Install dependencies
bun install

# Setup environment
cp .example.env .env.local
# Add your Clerk and Convex keys

# Push schema
npx convex dev

# Run app
bun start
```

## Environment Variables

```env
EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
EXPO_PUBLIC_CONVEX_URL=https://your-app.convex.cloud
CLERK_JWT_ISSUER_DOMAIN=https://your-app.clerk.accounts.dev
```

## Payment Methods

- Cash
- Card
- NFC (Apple Pay, Google Pay, contactless)

## License

MIT
