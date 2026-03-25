import { api } from "@/convex/_generated/api";
import { useConvexAuth, useMutation, useQuery } from "convex/react";
import { Redirect, Stack } from "expo-router";
import { useEffect } from "react";
import { ActivityIndicator, View } from "react-native";


export default function Layout() {
    const { isAuthenticated, isLoading } = useConvexAuth();
    const user = useQuery(api.user.current);
    const ensureRole = useMutation(api.user.ensureRole);

    useEffect(() => {
        if (isAuthenticated && user && !user.role) {
            ensureRole();
        }
    }, [isAuthenticated, user]);

    if (isLoading || (isAuthenticated && user === undefined)) {
        return (
            <View className="flex-1 items-center justify-center">
                <ActivityIndicator />
            </View>
        )
    }

    if (!isAuthenticated) {
        return <Redirect href="/(auth)" />
    }

    // Role-based redirection logic
    if (user) {
        if (user.role === "merchant") {
            return (
                <Stack>
                    <Stack.Screen name="(merchant)" options={{ headerShown: false }} />
                    <Stack.Screen name="profile" options={{ headerShown: false, presentation: 'modal' }} />
                </Stack>
            );
        }

        // Default to guest/customer
        return (
            <Stack>
                <Stack.Screen name="index" options={{ headerShown: false }} />
                <Stack.Screen name="(guest)" options={{ headerShown: false }} />
                <Stack.Screen name="profile" options={{ headerShown: false, presentation: 'modal' }} />
            </Stack>
        );
    }


    return (
        <Stack>
            <Stack.Screen name="index" options={{ headerShown: false }} />
            <Stack.Screen name="profile" options={{ headerShown: false, presentation: 'modal' }} />
            <Stack.Screen name="(guest)" options={{ headerShown: false }} />
            <Stack.Screen name="(merchant)" options={{ headerShown: false }} />
        </Stack>
    )
}   