import SignOut from "@/components/sign-out";
import ThemeSwitcher from "@/components/ui/theme-switcher";
import { api } from "@/convex/_generated/api";
import { useConvexAuth, useQuery } from "convex/react";
import { ActivityIndicator, ScrollView, Text, View } from "react-native";



export default function Profile() {
    const { isAuthenticated, isLoading } = useConvexAuth();
    const user = useQuery(api.user.current, isAuthenticated ? {} : "skip");


    if (isLoading || (isAuthenticated && user === undefined)) {
        return (
            <View className="flex-1 items-center justify-center">
                <ActivityIndicator />
            </View>
        )
    }

    return (
        <ScrollView
            className="flex-1 bg-white dark:bg-black"
            contentContainerClassName="p-4 gap-4"
            showsHorizontalScrollIndicator={false}
            pagingEnabled
        >

            {/* Basic Profile */}
            <View className="items-center justify-between gap-4">
                <View className="w-24 h-24 rounded-full bg-gray-200 dark:bg-gray-700" />
                <Text className="text-xl font-bold text-black dark:text-white">{user?.name}</Text>
                <Text className="text-sm text-gray-500 dark:text-gray-400">{user?.email}</Text>
                <Text className="text-sm text-gray-500 dark:text-gray-400">{user?.role}</Text>
            </View>

            {/* Stats */}

            <SignOut />

            <ThemeSwitcher />


        </ScrollView>
    )
}