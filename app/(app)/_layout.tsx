import { useConvexAuth, useQuery } from 'convex/react';
import { Redirect, router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ActivityIndicator, View, Text, TouchableOpacity } from 'react-native';

import { api } from '@/convex/_generated/api';

export default function AppLayout() {
    const { isAuthenticated, isLoading } = useConvexAuth();
    const user = useQuery(api.user.current);
    const needsOnboarding = useQuery(api.user.needsOnboarding);

    if (isLoading) {
        return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                <ActivityIndicator size="large" />
            </View>
        );
    }

    if (!isAuthenticated) {
        return <Redirect href="/(auth)" />;
    }

    // First time user - show onboarding
    if (needsOnboarding) {
        return (
            <SafeAreaView className="flex-1 bg-white items-center justify-center px-6">
                <Text className="text-2xl font-bold mb-2">Create your business</Text>
                <Text className="text-gray-500 text-center mt-4">
                    Get started in minutes
                </Text>
                <TouchableOpacity 
                    className="bg-blue-500 px-6 py-3 rounded-lg"
                    onPress={() => router.push('/onboarding')}
                >
                    <Text className="text-white font-semibold">Get Started</Text>
                </TouchableOpacity>
            </SafeAreaView>
        );
    }

    // Has organization - redirect to dashboard
    if (user?.organization) {
        return <Redirect href={"/(owner)" as any} />;
    }

    // Fallback to auth if no clear path
    return <Redirect href={"/(auth)" as any} />;
}
