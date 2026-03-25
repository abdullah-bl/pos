import { Stack } from 'expo-router';

export default function CashierLayout() {
    return (
        <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="index" />
            <Stack.Screen name="cart" />
            <Stack.Screen name="payment" />
        </Stack>
    );
}
