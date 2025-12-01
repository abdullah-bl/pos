import { Stack } from "expo-router";



export default function ScreenLayout() {
    return (
        <Stack screenOptions={{ headerShadowVisible: false }}>
            <Stack.Screen name="index" options={{ title: 'Screens' }} />
            <Stack.Screen name="[id]/index" options={{ title: 'Screen Detail' }} />
            <Stack.Screen name="create" options={{ headerShown: false, presentation: "modal" }} />
        </Stack>
    )
}