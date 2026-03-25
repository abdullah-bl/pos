import Icon from "@/components/ui/icons";
// import { trpc } from "@/lib/trpc";
import { api } from "@/convex/_generated/api";
import { useQuery } from "convex/react";
import { Link, Stack, useRouter } from "expo-router";
import React, { useState } from "react";
import {
    ActivityIndicator,
    Image,
    Pressable,
    ScrollView,
    Text,
    TextInput,
    View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function Home() {
    const { top } = useSafeAreaInsets();
    const router = useRouter();
    const [search, setSearch] = useState("");

    // Fetch restaurants
    const restaurants = useQuery(api.restaurant.list);
    const isLoading = restaurants === undefined;

    const filteredRestaurants = restaurants?.filter(r =>
        r.name?.toLowerCase().includes(search.toLowerCase()) ||
        r.cuisine?.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <>

            <Stack.Screen options={{
                headerSearchBarOptions: {
                    placement: 'automatic',
                    placeholder: 'ابحث عن مطعم أو نوع أكل...',
                    onChangeText(e) {
                        setSearch(e.nativeEvent.text)
                    },

                }
            }} />

            <View className="flex-1 bg-white dark:bg-black" style={{ paddingTop: top }}>
                {/* Header */}
                <View className="px-4 py-4 flex-row justify-between items-center">
                    <Link href="/(app)/profile" asChild>
                        <Pressable className="p-2 bg-gray-100 dark:bg-zinc-800 rounded-full">
                            <Icon name="User" size={20} color={"" /* handled by wrapper logic? no, component defaults check theme */} />
                        </Pressable>
                    </Link>
                    <View className="items-end">
                        <Text className="text-sm text-zinc-500 font-medium">مرحباً بك في</Text>
                        <Text className="text-xl font-bold text-black dark:text-white">طابور</Text>
                    </View>
                </View>

                {/* Search */}
                <View className="px-4 mb-6">
                    <View className="flex-row items-center bg-gray-100 dark:bg-zinc-900 rounded-2xl px-4 py-3 gap-3">
                        <Icon name="Search" size={20} color="#9ca3af" />
                        <TextInput
                            placeholder="ابحث عن مطعم أو نوع أكل..."
                            placeholderTextColor="#9ca3af"
                            className="flex-1 text-right text-black dark:text-white text-base font-medium"
                            value={search}
                            onChangeText={setSearch}
                        />
                    </View>
                </View>

                {/* Filters (Mock) */}
                {/* <ScrollView 
                horizontal 
                showsHorizontalScrollIndicator={false} 
                className="px-4 mb-6"
                contentContainerStyle={{ paddingRight: 16, gap: 10, flexDirection: 'row-reverse' }}
            >
                {["الكل", "إيطالي", "برجر", "آسيوي", "كافيه"].map((filter, i) => (
                    <Pressable 
                        key={i} 
                        className={`px-5 py-2 rounded-full ${i === 0 ? 'bg-black dark:bg-white' : 'bg-gray-100 dark:bg-zinc-900'}`}
                    >
                        <Text className={`text-sm font-semibold ${i === 0 ? 'text-white dark:text-black' : 'text-black dark:text-white'}`}>
                            {filter}
                        </Text>
                    </Pressable>
                ))}
            </ScrollView> */}

                {/* List */}
                {isLoading ? (
                    <View className="flex-1 justify-center items-center">
                        <ActivityIndicator size="large" />
                    </View>
                ) : (
                    <ScrollView
                        className="flex-1 px-4"
                        contentContainerStyle={{ paddingBottom: 100, gap: 16 }}
                    >
                        <Text className="text-xl font-bold text-black dark:text-white text-right mb-2">
                            المطاعم المميزة
                        </Text>

                        {filteredRestaurants?.length === 0 ? (
                            <View className="items-center justify-center py-20">
                                <Text className="text-zinc-500 text-base">لا توجد مطاعم مطابقة</Text>
                            </View>
                        ) : (
                            filteredRestaurants?.map((restaurant: any) => (
                                <Link key={restaurant._id} href={`/(app)/(customer)/restaurant/${restaurant._id}`} asChild>
                                    <Pressable className="bg-white dark:bg-zinc-900 rounded-3xl overflow-hidden shadow-sm border border-gray-100 dark:border-zinc-800">
                                        {/* Image */}
                                        <View className="h-48 bg-gray-200 dark:bg-zinc-800">
                                            {restaurant.imageUrl && (
                                                <Image
                                                    source={{ uri: restaurant.imageUrl }}
                                                    className="w-full h-full"
                                                    resizeMode="cover"
                                                />
                                            )}
                                            {/* Status Badge */}
                                            <View className="absolute top-4 right-4 bg-white/90 dark:bg-black/80 px-3 py-1 rounded-full backdrop-blur-md">
                                                <Text className="text-xs font-bold text-black dark:text-white">
                                                    {restaurant.waitlistActive ? "قائمة انتظار" : "متاح للحجز"}
                                                </Text>
                                            </View>
                                        </View>

                                        {/* Details */}
                                        <View className="p-4 gap-2">
                                            <View className="flex-row justify-between items-start">
                                                {/* Rating */}
                                                <View className="flex-row items-center gap-1 bg-gray-50 dark:bg-zinc-800 px-2 py-1 rounded-lg">
                                                    <Text className="text-xs font-bold text-black dark:text-white">{restaurant.rating || "4.8"}</Text>
                                                    <Icon name="Star" size={12} color="#FBBF24" weight="bold" />
                                                </View>
                                                <View className="items-end flex-1">
                                                    <Text className="text-lg font-bold text-black dark:text-white text-right">
                                                        {restaurant.name}
                                                    </Text>
                                                    <Text className="text-sm text-zinc-500 text-right">
                                                        {restaurant.cuisine} • {restaurant.location}
                                                    </Text>
                                                </View>
                                            </View>
                                        </View>
                                    </Pressable>
                                </Link>
                            ))
                        )}
                    </ScrollView>
                )}
            </View>
        </>

    );
}