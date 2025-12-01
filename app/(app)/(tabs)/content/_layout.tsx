import { Stack } from "expo-router";


export default function ContentLayout() {
    return (
        <Stack>
            <Stack.Screen name="index" options={{ headerShadowVisible: false, title: "Content" }} />
            <Stack.Screen name="[id]/index" options={{ headerShadowVisible: false, title: "Content Detail", animation: "fade" }} />
            <Stack.Screen name="create" options={{ headerShown: false, presentation: "modal" }} />
        </Stack>
    )
}