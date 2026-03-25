import Icon from "@/components/ui/icons";
import { api } from "@/convex/_generated/api";
import { useAuth } from "@clerk/clerk-expo";
import { useConvexAuth, useMutation, useQuery } from "convex/react";
import { useRouter } from "expo-router";
import React from "react";
import {
    ActivityIndicator,
    Alert,
    Pressable,
    RefreshControl,
    ScrollView,
    Text,
    View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function Bookings() {
    const { top } = useSafeAreaInsets();
    const { isAuthenticated } = useConvexAuth();
    const { signOut } = useAuth();
    const user = useQuery(api.user.current, isAuthenticated ? {} : "skip");

    // Convex auto-updates
    const data = useQuery(api.guests.queries.getMyBookings);
    const router = useRouter();
    const isLoading = data === undefined;
    const refetch = () => { }; // No-op, auto updates

    const cancelMutation = useMutation(api.guests.mutations.cancelBooking);

    const handleCancel = (id: string, type: "reservation" | "waitlist") => {
        Alert.alert(
            "تأكيد الالغاء",
            "هل أنت متأكد من إلغاء الحجز؟",
            [
                { text: "تراجع", style: "cancel" },
                {
                    text: "نعم الغاء",
                    style: "destructive",
                    onPress: () => cancelMutation({ id, type })
                }
            ]
        );
    };

    if (isLoading) {
        return (
            <View className="flex-1 justify-center items-center bg-white dark:bg-black">
                <ActivityIndicator />
            </View>
        );
    }

    const { reservations = [], waitlist = [] } = data || {};
    const hasItems = reservations.length > 0 || waitlist.length > 0;

    return (
        <>
            <View className="flex-1 bg-white dark:bg-black" style={{ paddingTop: top }}>
                <View className="px-4 py-4 mb-2">
                    <Text className="text-3xl font-bold text-black dark:text-white text-right">حجوزاتي</Text>
                </View>

                <ScrollView
                    refreshControl={<RefreshControl refreshing={isLoading} onRefresh={refetch} />}
                    contentContainerStyle={{ padding: 16, gap: 24, paddingBottom: 100 }}
                >
                    {!hasItems && (
                        <View className="items-center justify-center py-20 gap-4">
                            <Icon name="Ticket" size={48} color="#d1d5db" />
                            <Text className="text-zinc-500 text-lg">لا توجد حجوزات نشطة</Text>
                        </View>
                    )}

                    {/* Waitlist Section */}
                    {waitlist.length > 0 && (
                        <View className="gap-4">
                            <Text className="text-xl font-bold text-black dark:text-white text-right">قائمة الانتظار</Text>
                            {waitlist.map((item: any) => (
                                <View key={item._id} className="bg-orange-50 dark:bg-orange-900/20 border border-orange-100 dark:border-orange-800 p-4 rounded-3xl">
                                    <View className="flex-row justify-between items-start mb-4">
                                        <View className="bg-orange-500 px-3 py-1 rounded-full">
                                            <Text className="text-white font-bold text-xs">{item.status === 'notified' ? 'دورك الآن!' : 'انتظار'}</Text>
                                        </View>
                                        <View>
                                            <Text className="text-lg font-bold text-right text-black dark:text-white">{item.restaurantName || "مطعم"}</Text>
                                            <Text className="text-zinc-500 text-right text-xs">تم الانضمام {new Date(item.timeJoined).toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' })}</Text>
                                        </View>
                                    </View>

                                    <View className="flex-row justify-between items-center bg-white dark:bg-black/50 p-4 rounded-2xl mb-4">
                                        <View className="items-center">
                                            <Text className="text-xs text-zinc-500">الأشخاص</Text>
                                            <Text className="text-lg font-bold dark:text-white">{item.partySize}</Text>
                                        </View>
                                        <View className="h-8 w-px bg-gray-200 dark:bg-zinc-700" />
                                        <View className="items-center w-20">
                                            <Text className="text-xs text-zinc-500">الدور</Text>
                                            <Text className="text-2xl font-black text-orange-600">#{1}</Text>
                                            {/* Mock position logic needed if we want dynamic. The router returns position on join only. We can enhance getMyBookings to return pos. Using 1 for now or hiding */}
                                        </View>
                                    </View>

                                    <Pressable
                                        onPress={() => handleCancel(item._id, "waitlist")}
                                        className="p-2 items-center"
                                    >
                                        <Text className="text-red-500 font-medium text-sm">إلغاء الانتظار</Text>
                                    </Pressable>
                                </View>
                            ))}
                        </View>
                    )}

                    {/* Reservations Section */}
                    {reservations.length > 0 && (
                        <View className="gap-4">
                            <Text className="text-xl font-bold text-black dark:text-white text-right">الحجوزات القادمة</Text>
                            {reservations.map((item: any) => (
                                <View key={item._id} className="bg-gray-50 dark:bg-zinc-900 border border-gray-100 dark:border-zinc-800 p-4 rounded-3xl">
                                    <View className="flex-row justify-between items-start mb-4">
                                        <View className="bg-black dark:bg-white px-3 py-1 rounded-full">
                                            <Text className="text-white dark:text-black font-bold text-xs">مؤكد</Text>
                                        </View>
                                        <View>
                                            <Text className="text-lg font-bold text-right text-black dark:text-white">{item.restaurantName || "مطعم"}</Text>
                                            <Text className="text-zinc-500 text-right text-xs">#{item._id.slice(0, 8)}</Text>
                                        </View>
                                    </View>

                                    <View className="flex-row-reverse gap-4 mb-4">
                                        <View className="flex-1 bg-white dark:bg-black p-3 rounded-2xl items-center gap-1">
                                            <Icon name="Calendar" size={16} color="#a1a1aa" />
                                            <Text className="font-bold text-black dark:text-white">{new Date(item.time).toLocaleDateString('ar-SA')}</Text>
                                        </View>
                                        <View className="flex-1 bg-white dark:bg-black p-3 rounded-2xl items-center gap-1">
                                            <Icon name="Clock" size={16} color="#a1a1aa" />
                                            <Text className="font-bold text-black dark:text-white">{new Date(item.time).toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' })}</Text>
                                        </View>
                                        <View className="flex-1 bg-white dark:bg-black p-3 rounded-2xl items-center gap-1">
                                            <Icon name="User" size={16} color="#a1a1aa" />
                                            <Text className="font-bold text-black dark:text-white">{item.partySize} أشخاص</Text>
                                        </View>
                                    </View>

                                    <Pressable
                                        onPress={() => handleCancel(item._id, "reservation")}
                                        className="p-2 items-center"
                                    >
                                        <Text className="text-red-500 font-medium text-sm">إلغاء الحجز</Text>
                                    </Pressable>
                                </View>
                            ))}
                        </View>
                    )}

                </ScrollView>
            </View>
        </>
    );
}
