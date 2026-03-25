

import Icon from "@/components/ui/icons";
import { router, Stack } from "expo-router";
import { Pressable } from "react-native";

export default function ProfileLayout() {


    const handleBack = () => {
        router.dismissTo("/");
    };

    return <Stack screenOptions={{ headerShadowVisible: false, headerTitle: "Profile" }}>
        <Stack.Screen name="index" options={{
            title: 'Profile',
            headerLeft: () => <Pressable onPress={handleBack} className="p-2"><Icon name="X" size={24} /></Pressable>,
            headerRight: () => <Pressable onPress={() => router.push('/profile/update')} className="p-2"><Icon name="Pencil" size={24} /></Pressable>,
        }} />
        <Stack.Screen name="update" options={{ title: 'Update Profile', headerLeft: () => <Pressable onPress={() => router.back()} className="p-2"><Icon name="ArrowLeft" size={24} /></Pressable> }} />
    </Stack>
}