import { Redirect } from 'expo-router';
import { useAuth } from '@clerk/clerk-expo";
import { useConvexAuth } from "convex/react";

export default function RootLayout() {
    const { isAuthenticated, isLoading } = useConvexAuth();

    if (!isAuthenticated) {
        return <Redirect href="/(auth)" />;
    }

    return <Redirect href="/(app)" />;
}
