import { useConvexAuth } from "convex/react";
import { Redirect } from "expo-router";
import { ActivityIndicator, View } from "react-native";


export default function Index() {
    const { isAuthenticated, isLoading } = useConvexAuth();

    if (isLoading) {
        return (
            <View className="flex-1 items-center justify-center">
                <ActivityIndicator />
            </View>
        )
    }

    if (!isAuthenticated) {
        return <Redirect href="/(auth)/sign-in" />;
    }

    return <Redirect href="/(app)/(guest)/(tabs)" />;
}