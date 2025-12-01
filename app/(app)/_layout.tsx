import { authClient } from "@/lib/auth-client";
import { Redirect, Stack } from "expo-router";

export default function Layout() {
    const { data: session, isPending: isSessionLoading } = authClient.useSession();

    if (!session && !isSessionLoading) {
        return <Redirect href="/(auth)" />
    }


    return (
        <Stack>
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="profile" options={{ headerShown: false, presentation: 'modal' }} />
            <Stack.Screen name="index" options={{ headerShown: false }} />
        </Stack>
    )
}   