import { api } from '@/convex/_generated/api';
import { getDeviceConfig } from '@/lib/device-auth';
import { useConvexAuth, useQuery } from 'convex/react';
import { Redirect } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';

export default function Index() {
    const { isAuthenticated, isLoading: authLoading } = useConvexAuth();
    const needsOnboarding = useQuery(api.user.needsOnboarding, isAuthenticated ? {} : 'skip');
    const [deviceConfig, setDeviceConfig] = useState<any>(null);
    const [checkingDevice, setCheckingDevice] = useState(true);

    console.log({ isAuthenticated, authLoading, needsOnboarding })

    useEffect(() => {
        checkDevice();
    }, []);

    const checkDevice = async () => {
        try {
            const config = await getDeviceConfig();
            setDeviceConfig(config);
        } catch (error) {
            console.error('Error checking device:', error);
        } finally {
            setCheckingDevice(false);
        }
    };

    // Still loading
    if (authLoading || checkingDevice || (isAuthenticated && needsOnboarding === undefined)) {
        console.log("Still loading")
        return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                <ActivityIndicator size="large" />
            </View>
        );
    }

    // Device is registered → Show PIN screen
    if (deviceConfig?.registered) {
        return <Redirect href="/device-pin" />;
    }

    // Device exists but not registered → Show setup
    if (deviceConfig && !deviceConfig.registered) {
        return <Redirect href="/device-setup" />;
    }

    // Not authenticated → Sign in
    if (!isAuthenticated) {
        return <Redirect href="/(auth)" />;
    }

    // Needs onboarding → Create organization
    if (needsOnboarding) {
        return <Redirect href="/onboarding" />;
    }

    // Authenticated and has organization → App
    return <Redirect href="/(app)" />;
}
