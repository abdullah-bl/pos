import { authClient } from "@/lib/auth-client";
import { router } from "expo-router";
import { Pressable, Text } from "react-native";



export default function SignOut() {

    const signOut = async () => {
        await authClient.signOut({
            fetchOptions: {
                onSuccess: () => {
                    router.push("/(auth)/sign-in"); // redirect to login page
                },
            },
        });
    }

    return (
        <Pressable onPress={signOut} className="p-4 rounded-lg bg-black dark:bg-white text-white dark:text-black flex-row items-center justify-center gap-2 w-full">
            <Text className="text-white dark:text-black font-medium text-lg" >
                Sign Out
            </Text>
        </Pressable>
    )
}