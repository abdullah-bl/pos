

import { Stack } from "expo-router";

export default function ProfileLayout() {
    return (
        <Stack screenOptions={{ headerShadowVisible: false, headerTitle: "Profile" }}>
            <Stack.Screen name="index" options={{ title: 'Profile' }} />
        </Stack>
    )
}