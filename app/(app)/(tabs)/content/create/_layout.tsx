import Icon from "@/components/ui/icons";
import { router, Stack } from "expo-router";
import { Pressable } from "react-native";
import { useUniwind } from "uniwind";



export default function CreateLayout() {
    const { theme } = useUniwind();
    return (
        <Stack screenOptions={{ headerShadowVisible: false }}>
            <Stack.Screen name="index" options={{ title: '', headerLeft: () => <Pressable onPress={() => router.back()} className="px-4"><Icon name="X" size={24} color={theme === 'dark' ? 'white' : 'black'} /></Pressable> }} />
            <Stack.Screen name="generate" options={{ title: 'Generate' }} />
        </Stack>
    )
}