import { api } from "@/convex/_generated/api";
import { useConvexAuth, useQuery } from "convex/react";
import { Redirect, Stack } from 'expo-router';
import { ActivityIndicator } from 'react-native';

export default function MerchantLayout() {
    const { isAuthenticated, isLoading } = useConvexAuth();
    const user = useQuery(api.user.current, isAuthenticated ? {} : "skip");

    if (isLoading || (isAuthenticated && user === undefined)) {
        return <ActivityIndicator />;
    }

    if (!isAuthenticated || !user) {
        return <Redirect href="/(auth)/sign-in" />;
    }

    // Double check role protection, though index.tsx should handle it too
    if (user.role !== 'merchant') {
        return <Redirect href="/(app)" />;
    }

    return (
        <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="index" />
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="onboarding" />
        </Stack>
    );
}
