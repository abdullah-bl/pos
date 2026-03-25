import { Stack } from "expo-router";

export default function RestaurantLayout() {
    return (
        <Stack>
            <Stack.Screen name="[id]" options={{ headerShown: false }} />
            <Stack.Screen name="book-modal" options={{ presentation: 'modal', headerShown: false }} />
            <Stack.Screen name="waitlist-modal" options={{ presentation: 'modal', headerShown: false }} />
        </Stack>
    );
}
