import Icon from "@/components/ui/icons";
import { authClient } from "@/lib/auth-client";
import { Link } from "expo-router";
import React, { useMemo } from "react";
import { ScrollView, Text, View } from "react-native";

export default function Home() {
    const { data: session, isPending: isSessionLoading } = authClient.useSession();

    const greeting = useMemo(() => {
        const hour = new Date().getHours();
        if (hour < 12) return "Good morning";
        if (hour < 18) return "Good afternoon";
        return "Good evening";
    }, [session?.user?.name]);

    return (
        <ScrollView className="flex-1 p-4 bg-white dark:bg-black"
            contentContainerClassName="gap-4"
        >
            <View className='flex-row justify-between items-center'>
                <Text className="text-2xl font-bold text-black dark:text-white">Home</Text>
                <Link href="/(app)/profile" className="p-2 text-black dark:text-white">
                    <Icon name="User" size={24} />
                </Link>
            </View>

            <View className="pb-4">
                <Text className="text-2xl font-bold text-black dark:text-white">
                    {greeting}, {session?.user?.name ?? session?.user?.email}!
                </Text>
            </View>
        </ScrollView>
    );
}