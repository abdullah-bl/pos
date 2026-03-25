import { useConvexAuth, from 'convex/react';
import { Redirect, from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ActivityIndicator, from 'react-native';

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
    if (user?.staff && user.staff.length > 0) {
        const role = user.staff[0].role;
        switch (role) {
            case 'owner':
                return <Redirect href="/(owner)" />;
            case 'manager':
                return <Redirect href="/(owner)" />;
            case 'cashier':
                return <Redirect href="/(cashier)" />;
            case 'kitchen':
                return <Redirect href="/(kitchen)" />;
            case 'kiosk':
                return <Redirect href="/(kiosk)" />;
            case 'display':
                return <Redirect href="/(display)" />;
            default:
                return <Redirect href="/(owner)" />;
        }
    }

    // Fallback to to return <Redirect href="/(auth)" />;
}
