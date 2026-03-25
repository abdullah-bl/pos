import SignOut from "@/components/sign-out";
import { api } from "@/convex/_generated/api";
import { useConvexAuth, useQuery } from "convex/react";
import { Redirect } from "expo-router";
import { ActivityIndicator, Text, View } from "react-native";


export default function Index() {
    const { isAuthenticated, isLoading } = useConvexAuth();
    const user = useQuery(api.user.current, isAuthenticated ? {} : "skip");

    if (isLoading || (isAuthenticated && user === undefined)) {
        return (
            <View className="flex-1 items-center justify-center">
                <ActivityIndicator />
            </View>
        )
    }

    if (!isAuthenticated || !user) {
        return <Redirect href="/(auth)/sign-in" />;
    }

    // check isDisabled
    if (user.banned) {
        return (<View className="flex-1 items-center justify-center p-4 gap-4">
            <Text className="text-xl font-bold text-black dark:text-white">
                Account Banned
            </Text>
            <Text className="text-base text-zinc-500 dark:text-zinc-400">
                Your account has been banned.
            </Text>
            <Text className="text-base text-zinc-500 dark:text-zinc-400">
                {user.bannedReason || "Reason not specified"}
            </Text>
            <Text className="text-base text-zinc-500 dark:text-zinc-400">
                {user.banExpires ? `Expires on ${user.banExpires}` : "Expires on unknown"}
            </Text>
            <Text className="text-base text-zinc-500 dark:text-zinc-400">
                Thank you for using our app!
            </Text>
            <SignOut />
        </View>)
    }


    // check role if merchant redirect to merchant
    if (user.role === 'merchant') {
        return <Redirect href="/(app)/(merchant)" />;
    }

    // check role if customer redirect to guest
    if (user.role === 'customer') {
        return <Redirect href="/(app)/(guest)" />;
    }

    return (
        <View className="flex-1 items-center justify-center p-4 gap-4">
            <Text className="text-xl font-bold text-black dark:text-white">
                Contact Support
            </Text>
            <Text className="text-base text-zinc-500 dark:text-zinc-400">
                If you are seeing this page, it means that the role of your account is not recognized.
            </Text>
            <Text className="text-base text-zinc-500 dark:text-zinc-400">
                Please contact support for assistance.
            </Text>
            <Text className="text-base text-zinc-500 dark:text-zinc-400">
                Thank you for using our app!
            </Text>
        </View>
    )
}