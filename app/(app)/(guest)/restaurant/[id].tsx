import Icon from "@/components/ui/icons";
// import { trpc } from "@/lib/trpc";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { useQuery } from "convex/react";
import { Link, useLocalSearchParams, useRouter } from "expo-router";
import React from "react";
import {
    ActivityIndicator,
    Image,
    Pressable,
    ScrollView,
    Text,
    View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function RestaurantDetails() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const { top, bottom } = useSafeAreaInsets();
    const router = useRouter();

    const restaurant = useQuery(api.restaurant.get, id ? { id: id as Id<"restaurants"> } : "skip");
    const isLoading = restaurant === undefined;
    // Also fetch dashboard stats to see if full? Or just assume client logic based on `waitlistActive`
    // For MVP, we use `waitlistActive` flag from restaurant object (which is manually toggled by restaurant)
    // or we could check occupancy. Let's use `waitlistActive` for simplicity as per plan.

    if (isLoading || !restaurant) {
        return (
            <View className="flex-1 justify-center items-center bg-white dark:bg-black">
                <ActivityIndicator size="large" />
            </View>
        );
    }

    return (
        <View className="flex-1 bg-white dark:bg-black">
            <ScrollView contentContainerStyle={{ paddingBottom: 150 }}>
                {/* Hero Image */}
                <View className="h-72 bg-gray-200 dark:bg-zinc-800 relative">
                    {restaurant.imageUrl && (
                        <Image
                            source={{ uri: restaurant.imageUrl }}
                            className="w-full h-full"
                            resizeMode="cover"
                        />
                    )}
                    <Pressable
                        onPress={() => router.back()}
                        className="absolute top-12 left-4 w-10 h-10 px-4 bg-white/50 dark:bg-black/50 rounded-full items-center justify-center shadow-sm"
                    >
                        <Icon name="ArrowLeft" size={20} />
                    </Pressable>
                </View>

                {/* Content */}
                <View className="px-5 py-6 -mt-6 bg-white dark:bg-black rounded-t-3xl min-h-screen">
                    <View className="flex-row justify-between items-start mb-2">
                        <View className="bg-gray-100 dark:bg-zinc-900 px-3 py-1 rounded-lg flex-row gap-1 items-center">
                            <Text className="text-sm font-bold text-black dark:text-white">{restaurant.rating || 4.8}</Text>
                            <Icon name="Star" size={14} color="#FBBF24" weight="bold" />
                        </View>
                        <Text className="text-2xl font-bold text-black dark:text-white text-right flex-1 ml-4">
                            {restaurant.name}
                        </Text>
                    </View>

                    <Text className="text-zinc-500 text-right text-base mb-6">
                        {restaurant.cuisine} • {restaurant.location}
                    </Text>

                    {/* Status */}
                    <View className="flex-row-reverse items-center gap-2 mb-8 bg-gray-50 dark:bg-zinc-900 p-4 rounded-2xl border border-gray-100 dark:border-zinc-800">
                        <View className={`w-3 h-3 rounded-full ${restaurant.waitlistActive ? 'bg-orange-500' : 'bg-emerald-500'}`} />
                        <Text className="text-base font-semibold text-black dark:text-white">
                            {restaurant.waitlistActive
                                ? "المطعم مزدحم حالياً (قائمة انتظار)"
                                : "تتوفر طاولات للحجز الفوري"}
                        </Text>
                    </View>

                    {/* Description */}
                    <Text className="text-lg font-bold text-black dark:text-white text-right mb-2">
                        عن المطعم
                    </Text>
                    <Text className="text-zinc-500 text-right leading-6 mb-8">
                        {restaurant.description || "مطعم مميز يقدم أشهى الأطباق بأسلوب عصري وأجواء رائعة تناسب الجميع."}
                    </Text>

                    {/* Location Map Placeholder */}
                    <View className="h-40 bg-gray-100 dark:bg-zinc-900 rounded-2xl items-center justify-center mb-8">
                        <View className="items-center gap-2">
                            <Icon name="MapPin" size={24} color="#a1a1aa" />
                            <Text className="text-zinc-400 font-medium">الموقع على الخريطة</Text>
                        </View>
                    </View>
                </View>
            </ScrollView>

            {/* Bottom Actions */}
            <View
                className="absolute bottom-0 left-0 right-0 bg-white dark:bg-black border-t border-gray-200 dark:border-zinc-800 px-6 py-4"
                style={{ paddingBottom: bottom + 16 }}
            >
                {restaurant.waitlistActive ? (
                    <Link href={`/(app)/(customer)/restaurant/waitlist-modal?restaurantId=${id}&name=${encodeURIComponent(restaurant.name || "")}`} asChild>
                        <Pressable className="bg-orange-600 active:bg-orange-700 p-4 rounded-2xl items-center shadow-lg shadow-orange-500/20">
                            <Text className="text-white font-bold text-lg">انضم لقائمة الانتظار</Text>
                            <Text className="text-orange-100 text-xs mt-1">وقت الانتظار المتوقع: 15-20 دقيقة</Text>
                        </Pressable>
                    </Link>
                ) : (
                    <Link href={`/(app)/(customer)/restaurant/book-modal?restaurantId=${id}&name=${encodeURIComponent(restaurant.name || "")}`} asChild>
                        <Pressable className="bg-black dark:bg-white active:bg-gray-800 p-4 rounded-2xl items-center shadow-lg">
                            <Text className="text-white dark:text-black font-bold text-lg">احجز طاولة الآن</Text>
                            <Text className="text-gray-400 dark:text-gray-600 text-xs mt-1">تأكيد فوري للحجز</Text>
                        </Pressable>
                    </Link>
                )}
            </View>
        </View>
    );
}
