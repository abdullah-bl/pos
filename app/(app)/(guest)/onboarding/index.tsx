import Icon from "@/components/ui/icons";
import Input from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";
import { router } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from "react-native";

export default function OnboardingUserInfo() {
    const { data: session, refetch } = authClient.useSession();
    const [name, setName] = useState(session?.user?.name || "");
    const [phone, setPhone] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    const handleNext = async () => {
        if (!name.trim()) return;

        setIsLoading(true);
        try {
            await authClient.updateUser({ name });
            // TODO: Save phone to your backend if needed
            await refetch();
            router.push("/(app)/(customer)/(tabs)");
        } catch (error) {
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            className="flex-1 bg-white dark:bg-black"
        >
            <ScrollView contentContainerClassName="flex-1 p-6 justify-center gap-6">
                <View className="gap-2">
                    <Text className="text-3xl font-bold text-black dark:text-white">
                        Welcome to ShaSha! 👋
                    </Text>
                    <Text className="text-base text-gray-500 dark:text-gray-400">
                        Let's get to know you a bit better.
                    </Text>
                </View>

                <View className="gap-4">
                    <Input
                        label="Your Name"
                        value={name}
                        onChangeText={setName}
                        placeholder="Enter your full name"
                    />
                    <Input
                        label="Phone Number (optional)"
                        value={phone}
                        onChangeText={setPhone}
                        placeholder="+1 (555) 000-0000"
                        keyboardType="phone-pad"
                    />
                </View>

                <Pressable
                    onPress={handleNext}
                    disabled={isLoading || !name.trim()}
                    className="bg-black dark:bg-white p-5 rounded-2xl flex-row items-center justify-center gap-3"
                    style={{ opacity: isLoading || !name.trim() ? 0.5 : 1 }}
                >
                    {isLoading ? (
                        <ActivityIndicator color="#fff" />
                    ) : (
                        <>
                            <Text className="text-base font-semibold text-white dark:text-black">
                                Continue
                            </Text>
                            <Icon name="ArrowRight" size={20} color="#fff" weight="bold" />
                        </>
                    )}
                </Pressable>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}
