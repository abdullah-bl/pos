import { ClerkProvider, useAuth } from "@clerk/clerk-expo";
import { tokenCache } from "@clerk/clerk-expo/token-cache";
import { ConvexReactClient } from "convex/react";
import { ConvexProviderWithClerk } from "convex/react-clerk";
import { ReactNode } from "react";



const convexUrl = process.env.EXPO_PUBLIC_CONVEX_URL!;
const clerkPublishableKey = process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY!;

if (!convexUrl) {
    throw new Error("Missing Convex URL");
}

if (!clerkPublishableKey) {
    throw new Error("Missing Clerk Publishable Key");
}



const convex = new ConvexReactClient(convexUrl, {
    unsavedChangesWarning: false,
});

export default function Provider({ children }: { children: ReactNode }) {
    return (
        <ClerkProvider
            tokenCache={tokenCache}
            publishableKey={clerkPublishableKey}
        >
            <ConvexProviderWithClerk client={convex} useAuth={useAuth}>
                {children}
            </ConvexProviderWithClerk>
        </ClerkProvider>
    )
}
