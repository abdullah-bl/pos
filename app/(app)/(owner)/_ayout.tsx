import { Redirect } from 'expo-router';

export default function AppIndex() {
    const { isAuthenticated, isLoading } = useConvexAuth();
    const userData = useQuery(api.user.current);
    
    if (needsOnboarding) {
        return <Redirect href="/onboarding" />;
    }

    // Not onboarding - show create organization screen
    return <Redirect href="/(owner)" />;
}

// If onboarding done, show organization creation
 return <Redirect href="/(cashier)" />;
}
