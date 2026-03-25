import Icon from "@/components/ui/icons";
import Input from "@/components/ui/input";
import { api } from "@/convex/_generated/api";
import { useConvexAuth, useMutation, useQuery } from "convex/react";
import { router } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from "react-native";




export default function UpdateProfile() {
    const { isAuthenticated, isLoading: isAuthLoading } = useConvexAuth();
    const user = useQuery(api.user.current, isAuthenticated ? {} : "skip");
    const updateUser = useMutation(api.user.update);
    const [userName, setUserName] = useState(user?.name || "");
    const [isLoading, setIsLoading] = useState(false);

    if (isAuthLoading || (isAuthenticated && user === undefined)) {
        return (
            <View className="flex-1 items-center justify-center">
                <ActivityIndicator />
            </View>
        )
    }

    const handleUpdate = async () => {
        setIsLoading(true);
        try {
            await updateUser({ name: userName });
            router.dismissTo("/(app)");
        } catch (error) {
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1 }} className="bg-white dark:bg-black">
            <ScrollView contentContainerClassName="p-4 gap-4">
                <View className="items-center justify-between gap-4">
                    <View className="w-24 h-24 rounded-full bg-gray-200 dark:bg-gray-700" />
                    <Text className="text-xl font-bold text-black dark:text-white">{user?.name}</Text>
                    <Text className="text-sm text-gray-500 dark:text-gray-400">{user?.email}</Text>
                </View>
                <Input
                    label="Name" value={userName} onChangeText={setUserName} />


                <Pressable onPress={handleUpdate} disabled={isLoading} className="bg-black dark:bg-white p-5 rounded-2xl flex-row items-center justify-center gap-3" style={{ opacity: isLoading ? 0.5 : 1 }}>
                    {isLoading ? (
                        <ActivityIndicator color="#fff" />
                    ) : (
                        <>
                            <Text className="text-base font-semibold text-white dark:text-black">Update</Text>
                            <Icon name="ArrowRight" size={20} color="#fff" weight="bold" />
                        </>
                    )}
                </Pressable>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}