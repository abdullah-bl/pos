import { authClient } from "@/lib/auth-client";
import { useOnboardingStore } from "@/stores/onboarding-store";
import { Redirect, Stack } from "expo-router";
import { ActivityIndicator, View } from "react-native";


export default function AuthLayout({ }) {
    const { isOnboardingCompleted } = useOnboardingStore();
    const { data: session, isPending: isSessionLoading } = authClient.useSession();


    if (session && !isSessionLoading) {
        return <Redirect href="/(app)/(tabs)" />
    }

    if (!session && isSessionLoading) {
        return (
            <View className="flex-1 items-center justify-center">
                <ActivityIndicator />
            </View>
        )
    }

    return (
        <Stack>
            <Stack.Protected guard={!isOnboardingCompleted}>
                <Stack.Screen name="index" options={{ headerShown: false }} />
            </Stack.Protected>
            <Stack.Protected guard={isOnboardingCompleted}>
                <Stack.Screen name="sign-in" options={{ headerShown: false }} />
                <Stack.Screen name="sign-up" options={{ headerShown: false }} />
            </Stack.Protected>
        </Stack>
    )
}