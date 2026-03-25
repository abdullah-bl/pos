import { api } from "@/convex/_generated/api";
import { useConvexAuth, useQuery } from "convex/react";
import { Redirect } from "expo-router";
import { ActivityIndicator, View } from "react-native";

export default function MerchantIndex() {
    const { isAuthenticated, isLoading } = useConvexAuth();
    const user = useQuery(api.user.current, isAuthenticated ? {} : "skip");
    const profile = useQuery(api.merchants.queries.getProfile, isAuthenticated ? {} : "skip");
    const isProfileLoading = profile === undefined;

    if (isLoading || (isAuthenticated && (user === undefined || profile === undefined))) {
        return (
            <View className="flex-1 items-center justify-center">
                <ActivityIndicator />
            </View>
        )
    }

    if (!isAuthenticated || !user) {
        return <Redirect href="/(auth)/sign-in" />;
    }

    const status = profile?.status || 'none';

    if (status === 'none') {
        return <Redirect href="/(app)/(merchant)/onboarding/form" />;
    }

    if (status === 'pending' || status === 'rejected') {
        return <Redirect href="/(app)/(merchant)/onboarding/status" />;
    }

    return <Redirect href="/(app)/(merchant)/(tabs)" />;
}