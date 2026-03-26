import { useAuth } from "@clerk/clerk-expo";
import { router } from "expo-router";
import { Pressable, Text } from "react-native";

export default function SignOut() {
    const { signOut: clerkSignOut } = useAuth();

    const signOut = async () => {
        await clerkSignOut();
        router.push("/(auth)/auth");
    }

    return (
        <Pressable onPress={signOut} className="p-4 rounded-lg bg-black dark:bg-white text-white dark:text-black flex-row items-center justify-center gap-2 w-full">
            <Text className="text-white dark:text-black font-medium text-lg" >
                Sign Out
            </Text>
        </Pressable>
    )
}