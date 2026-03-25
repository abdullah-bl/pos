import Icon from "@/components/ui/icons";
import { authClient } from "@/lib/auth-client";
// import { trpc } from "@/lib/trpc";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { useMutation } from "convex/react";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useState } from "react";
import {
    ActivityIndicator,
    Pressable,
    ScrollView,
    Text,
    TextInput,
    View,
} from "react-native";

export default function WaitlistModal() {
    const { restaurantId, name: restaurantName } = useLocalSearchParams<{ restaurantId: string; name: string }>();
    const router = useRouter();
    const { data: session } = authClient.useSession();

    // State
    const [partySize, setPartySize] = useState(2);
    const [name, setName] = useState(session?.user?.name || "");
    const [phone, setPhone] = useState(session?.user?.phoneNumber || "");
    const [isPending, setIsPending] = useState(false);

    const [successData, setSuccessData] = useState<any>(null);

    const joinWaitlist = useMutation(api.guests.mutations.joinWaitlist);

    const handleConfirm = async () => {
        try {
            setIsPending(true);
            const data = await joinWaitlist({
                restaurantId: restaurantId as Id<"restaurants">,
                guestName: name || "ضيف",
                guestPhone: phone || "0000000000",
                partySize: partySize,
            });
            setSuccessData(data);
        } catch (error) {
            console.error("Failed to join waitlist:", error);
        } finally {
            setIsPending(false);
        }
    };

    if (successData) {
        return (
            <View className="flex-1 bg-white dark:bg-black items-center justify-center p-6 gap-6">
                <View className="w-20 h-20 bg-orange-100 dark:bg-orange-900 rounded-full items-center justify-center">
                    <Icon name="Clock" size={40} color="#ea580c" />
                </View>
                <Text className="text-3xl font-bold text-center text-black dark:text-white">تم الانضمام للقائمة!</Text>
                <View className="bg-gray-50 dark:bg-zinc-900 p-6 rounded-2xl w-full items-center gap-2">
                    <Text className="text-zinc-500">دورك في القائمة</Text>
                    <Text className="text-6xl font-black text-orange-500">#{successData.position}</Text>
                    <Text className="text-zinc-400 text-sm">تقريب الانتظار: {successData.position * 10} دقيقة</Text>
                </View>
                <Pressable
                    onPress={() => {
                        router.dismiss();
                        router.replace("/(app)/(customer)/(tabs)/bookings");
                    }}
                    className="bg-black dark:bg-white px-8 py-4 rounded-2xl w-full"
                >
                    <Text className="text-white dark:text-black font-bold text-center text-lg">متابعة حالتي</Text>
                </Pressable>
            </View>
        );
    }

    return (
        <View className="flex-1 bg-white dark:bg-black">
            <View className="px-4 py-4 flex-row justify-between items-center border-b border-gray-100 dark:border-zinc-800">
                <Text className="text-lg font-bold">الانضمام للانتظار</Text>
                <Pressable onPress={() => router.back()}>
                    <Icon name="X" size={24} />
                </Pressable>
            </View>

            <ScrollView className="flex-1 p-4" contentContainerStyle={{ gap: 24 }}>
                {/* Restaurant Info */}
                <View>
                    <Text className="text-zinc-500 text-right mb-1">المطعم</Text>
                    <Text className="text-2xl font-bold text-right">{restaurantName}</Text>
                </View>

                {/* Party Size */}
                <View>
                    <Text className="text-lg font-bold text-right mb-3">عدد الأشخاص</Text>
                    <View className="flex-row-reverse gap-3 flex-wrap">
                        {[1, 2, 3, 4, 5, 6, 7, 8].map(num => (
                            <Pressable
                                key={num}
                                onPress={() => setPartySize(num)}
                                className={`w-12 h-12 rounded-full items-center justify-center border ${partySize === num ? 'bg-black border-black dark:bg-white dark:border-white' : 'bg-white border-gray-200 dark:bg-black dark:border-zinc-800'}`}
                            >
                                <Text className={`font-bold ${partySize === num ? 'text-white dark:text-black' : 'text-black dark:text-white'}`}>{num}</Text>
                            </Pressable>
                        ))}
                    </View>
                </View>

                {/* Contact */}
                <View className="gap-2">
                    <Text className="text-lg font-bold text-right">معلومات التواصل</Text>
                    <TextInput
                        placeholder="الاسم"
                        value={name}
                        onChangeText={setName}
                        className="bg-gray-50 dark:bg-zinc-900 p-4 rounded-xl text-right text-lg"
                    />
                    <TextInput
                        placeholder="رقم الجوال"
                        value={phone}
                        onChangeText={setPhone}
                        className="bg-gray-50 dark:bg-zinc-900 p-4 rounded-xl text-right text-lg"
                        keyboardType="phone-pad"
                    />
                </View>

            </ScrollView>

            {/* Footer */}
            <View className="p-4 border-t border-gray-100 dark:border-zinc-800">
                <Pressable
                    onPress={handleConfirm}
                    disabled={isPending}
                    className="p-4 rounded-2xl items-center flex-row justify-center gap-2 bg-orange-600 active:bg-orange-700"
                >
                    {isPending ? (
                        <ActivityIndicator color="#fff" />
                    ) : (
                        <Text className="text-lg font-bold text-white">
                            دخول القائمة
                        </Text>
                    )}
                </Pressable>
            </View>
        </View>
    );
}
