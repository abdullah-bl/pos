# Clerk + Convex Migration Guide

This guide outlines the migration from `@convex-dev/auth` to **Clerk** for authentication, following the official Clerk and Convex documentation.

## Summary of Changes

### 1. Package Changes
- **Removed**: `@convex-dev/auth`
- **Installed**: `@clerk/clerk-expo`

### 2. Files Updated

#### New Files
- `convex/auth.config.ts` - Clerk JWT configuration
- `MIGRATION-CLERK.md` - This guide

#### Modified Files
- `convex/schema.ts` - Removed `authTables`, added `clerkId` to users table
- `providers/ConvexProvider.tsx` - Now uses `ConvexProviderWithClerk`
- `lib/auth-client.ts` - Updated to use Clerk hooks
- `convex/user.ts` - Now uses `ctx.auth.getUserIdentity()`
- `convex/restaurant.ts` - Updated auth pattern
- `convex/products.ts` - Updated auth pattern
- `convex/orders.ts` - Updated auth pattern
- `convex/tables.ts` - Updated auth pattern
- `convex/analytics.ts` - Updated auth pattern
- `convex/merchants/mutations.ts` - Updated auth pattern
- `convex/merchants/queries.ts` - Updated auth pattern
- `convex/guests/mutations.ts` - Updated auth pattern
- `convex/guests/queries.ts` - Updated auth pattern

#### Deleted Files
- `convex/auth.ts` - No longer needed with Clerk
- `convex/phone.ts` - No longer needed with Clerk
- `convex/http.ts` - No longer needed with Clerk

## Setup Instructions

### 1. Clerk Dashboard Setup

1. **Create a Clerk Application**
   - Go to https://dashboard.clerk.com
   - Create a new application
   - Select authentication methods (Email, Phone, Social providers, etc.)

2. **Get your Publishable Key**
   - Go to API Keys page
   - Copy the **Publishable key** (starts with `pk_test_` for dev)

3. **Create JWT Template for Convex**
   - Go to JWT Templates page
   - Click "New template"
   - Select "Convex" from the list
   - Copy the **Issuer URL** (looks like `https://verb-noun-00.clerk.accounts.dev`)

### 2. Environment Variables

Add to your `.env.local` file:

```env
# Clerk
EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...

# Convex
EXPO_PUBLIC_CONVEX_URL=https://your-app.convex.cloud
```

### 3. Convex Dashboard Setup

1. **Set Environment Variable in Convex**
   - Go to https://dashboard.convex.dev
   - Navigate to your project
   - Go to Settings > Environment Variables
   - Add variable:
     - Name: `CLERK_FRONTEND_API_URL`
     - Value: Your Clerk Issuer URL (e.g., `https://verb-noun-00.clerk.accounts.dev`)

2. **Push Schema Changes**
   ```bash
   npx convex dev
   ```

## Authentication Flow

### With Clerk

1. User signs in using Clerk's authentication UI/hooks
2. Clerk stores the session token securely (using expo-secure-store)
3. `ConvexProviderWithClerk` automatically fetches the JWT token from Clerk
4. Convex validates the token using the `CLERK_FRONTEND_API_URL`
5. In Convex functions, use `ctx.auth.getUserIdentity()` to get user info:
   - `identity.subject` - Clerk user ID
   - `identity.email` - User's email
   - `identity.name` - User's name
   - etc.

### Key Differences from @convex-dev/auth

| Feature | @convex-dev/auth | Clerk |
|---------|------------------|-------|
| Auth tables | Managed by library (users, sessions, etc.) | Managed by Clerk (no tables needed) |
| User ID in Convex | Convex internal ID | Clerk ID (via `identity.subject`) |
| Get current user | `getAuthUserId(ctx)` | `ctx.auth.getUserIdentity()` |
| Client provider | `ConvexAuthProvider` | `ClerkProvider` + `ConvexProviderWithClerk` |
| Sign in UI | Custom or library provided | Clerk components or custom flows |
| Phone auth | Built-in | Via Clerk dashboard |
| Social auth | Manual setup | One-click in Clerk dashboard |

## Using Auth in Components

### Before (@convex-dev/auth)
```tsx
import { useConvexAuth } from "convex/react";

function MyComponent() {
  const { isAuthenticated, isLoading } = useConvexAuth();
  // ...
}
```

### After (Clerk)
```tsx
import { useAuth } from "@clerk/clerk-expo";
import { useConvexAuth } from "convex/react";

function MyComponent() {
  // Use Clerk's auth for session state
  const { isSignedIn, isLoaded } = useAuth();
  
  // Use Convex's auth for Convex-specific auth state
  const { isAuthenticated } = useConvexAuth();
  
  // ...
}
```

### Accessing User Data

```tsx
import { useUser } from "@clerk/clerk-expo";

function Profile() {
  const { user } = useUser();
  
  return (
    <View>
      <Text>{user?.fullName}</Text>
      <Text>{user?.primaryEmailAddress?.emailAddress}</Text>
    </View>
  );
}
```

## Using Auth in Convex Functions

### Before (@convex-dev/auth)
```typescript
import { getAuthUserId } from "@convex-dev/auth/server";

export const myFunction = query({
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Unauthorized");
    
    const user = await ctx.db.get(userId);
    // ...
  },
});
```

### After (Clerk)
```typescript
export const myFunction = query({
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");
    
    // Look up user in your database by Clerk ID
    const user = await ctx.db
      .query("users")
      .withIndex("clerkId", (q) => q.eq("clerkId", identity.subject))
      .first();
    
    // ...
  },
});
```

## Sign In/Sign Up Flows

Clerk requires custom flows for Expo native apps. See the official Clerk documentation for examples:
- https://clerk.com/docs/quickstarts/expo

## Troubleshooting

### "Environment variable CLERK_FRONTEND_API_URL is not set"
- Make sure you've set the `CLERK_FRONTEND_API_URL` in the Convex Dashboard
- The value should be your Clerk Issuer URL from the JWT template

### "Unauthorized" errors
- Ensure the user is signed in with Clerk
- Check that `ConvexProviderWithClerk` is properly wrapping your app
- Verify the JWT template is correctly configured in Clerk dashboard

### Type errors
- Run `npx convex dev` to regenerate types
- Restart your TypeScript server / IDE

## Next Steps

1. Set up Clerk environment variables (see Setup Instructions above)
2. Run `npx convex dev` to push schema changes
3. Update your sign-in/sign-up screens to use Clerk's hooks
4. Test authentication flow
5. Deploy to production:
   - Update environment variables for production
   - Configure production Clerk instance
   - Run `npx convex deploy`

## Resources

- [Clerk + Convex Official Docs](https://docs.convex.dev/auth/clerk)
- [Clerk Expo Quickstart](https://clerk.com/docs/quickstarts/expo)
- [Convex Auth in Functions](https://docs.convex.dev/auth/functions-auth)
