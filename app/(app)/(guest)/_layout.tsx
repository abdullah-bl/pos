import { api } from "@/convex/_generated/api";
import { useConvexAuth, useQuery } from "convex/react";
import { Redirect, Stack } from "expo-router";

export default function Layout() {
    const { isAuthenticated, isLoading } = useConvexAuth();
    const user = useQuery(api.user.current, isAuthenticated ? {} : "skip");

    if (!isAuthenticated && !isLoading) {
        return <Redirect href="/(auth)" />
    }

    // Double check role protection, though index.tsx should handle it too
    if (user && user.role !== 'customer') {
        return <Redirect href="/(app)" />;
    }

    return (
        <Stack>
            <Stack.Screen name="index" options={{ headerShown: false }} />
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="restaurant" options={{ headerShown: false }} />
            <Stack.Screen name="onboarding" options={{ headerShown: false }} />
        </Stack>
    )
}