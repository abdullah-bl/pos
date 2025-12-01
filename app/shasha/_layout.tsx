import { Stack } from "expo-router";



export default function ShashaLayout() {
    return (
        <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="index" options={{ title: 'Shasha' }} />
        </Stack>
    )
}