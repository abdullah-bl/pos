import { api } from "@/convex/_generated/api";
import { useAuthFlowStore } from "@/stores/auth-flow-store";
import { useOnboardingStore } from "@/stores/onboarding-store";
import { useConvexAuth, useQuery } from "convex/react";
import { Redirect, Stack } from "expo-router";
import { ActivityIndicator, View } from "react-native";


export default function AuthLayout({ }) {
    const { isOnboardingCompleted } = useOnboardingStore();
    const { isAuthenticated, isLoading } = useConvexAuth();
    const user = useQuery(api.user.current, isAuthenticated ? {} : "skip");
    const { isUpgradingToMerchant } = useAuthFlowStore();

    if (isAuthenticated && user && !isUpgradingToMerchant) {
        return <Redirect href="/(app)" />
    }

    if (!isAuthenticated && isLoading) {
        return (
            <View className="flex-1 items-center justify-center">
                <ActivityIndicator />
            </View>
        )
    }

    return (
        <Stack screenOptions={{ headerShown: false, animation: 'fade' }}>
            <Stack.Protected guard={!isOnboardingCompleted}>
                <Stack.Screen name="index" options={{ headerShown: false }} />
            </Stack.Protected>
            <Stack.Protected guard={isOnboardingCompleted}>
                <Stack.Screen name="auth" options={{ headerShown: false }} />
            </Stack.Protected>
        </Stack>
    )
}