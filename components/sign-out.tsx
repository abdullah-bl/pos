import { authClient } from "@/lib/auth-client";
import { router } from "expo-router";
import { Pressable, Text } from "react-native";



export default function SignOut() {

    const signOut = async () => {
        await authClient.signOut({
            fetchOptions: {
                onSuccess: () => {
                    router.push("/auth"); // redirect to login page
                },
            },
        });
    }

    return (
        <Pressable onPress={signOut} className="p-4 rounded-lg bg-black text-white">
            <Text className="text-white">
                Sign Out
            </Text>
        </Pressable>
    )
}