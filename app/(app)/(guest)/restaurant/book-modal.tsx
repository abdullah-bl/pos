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

export default function BookModal() {
    const { restaurantId, name: restaurantName } = useLocalSearchParams<{ restaurantId: string; name: string }>();
    const router = useRouter();
    const { data: session } = authClient.useSession();

    // State
    const [partySize, setPartySize] = useState(2);
    const [selectedTime, setSelectedTime] = useState<string | null>(null);
    const [name, setName] = useState(session?.user?.name || "");
    const [phone, setPhone] = useState(session?.user?.phoneNumber || ""); // Depending on user schema
    const [isPending, setIsPending] = useState(false);

    const [success, setSuccess] = useState(false);

    const createReservation = useMutation(api.guests.mutations.createReservation);

    const generateTimeSlots = () => {
        // Generate next 4 hours slots
        const slots = [];
        const now = new Date();
        now.setMinutes(Math.ceil(now.getMinutes() / 30) * 30);
        now.setSeconds(0);

        for (let i = 0; i < 8; i++) {
            const time = new Date(now.getTime() + i * 30 * 60000);
            slots.push(time);
        }
        return slots;
    };

    const timeSlots = generateTimeSlots();

    const handleConfirm = async () => {
        if (!selectedTime) return;
        try {
            setIsPending(true);
            await createReservation({
                restaurantId: restaurantId as Id<"restaurants">,
                guestName: name || "ضيف",
                guestPhone: phone || "0000000000",
                partySize: partySize,
                time: selectedTime
            });
            setSuccess(true);
        } catch (error) {
            console.error("Reservation failed:", error);
        } finally {
            setIsPending(false);
        }
    };

    if (success) {
        return (
            <View className="flex-1 bg-white dark:bg-black items-center justify-center p-6 gap-6">
                <View className="w-20 h-20 bg-green-100 dark:bg-green-900 rounded-full items-center justify-center text-emerald-600 dark:text-emerald-400">
                    <Icon name="Check" size={40} />
                </View>
                <Text className="text-3xl font-bold text-center text-black dark:text-white">تم الحجز بنجاح!</Text>
                <Text className="text-zinc-500 text-center text-lg">
                    تم تأكيد حجزك في {restaurantName} {"\n"}
                    عدد {partySize} أشخاص • {new Date(selectedTime!).toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' })}
                </Text>
                <Pressable
                    onPress={() => {
                        router.dismiss();
                        router.replace("/(app)/(customer)/(tabs)/bookings");
                    }}
                    className="bg-black dark:bg-white px-8 py-4 rounded-2xl w-full"
                >
                    <Text className="text-white dark:text-black font-bold text-center text-lg">عرض حجوزاتي</Text>
                </Pressable>
            </View>
        );
    }

    return (
        <View className="flex-1 bg-white dark:bg-black">
            <View className="px-4 py-4 flex-row justify-between items-center border-b border-gray-100 dark:border-zinc-800">
                <Text className="text-lg font-bold">إتمام الحجز</Text>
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

                {/* Time */}
                <View>
                    <Text className="text-lg font-bold text-right mb-3">الوقت</Text>
                    <View className="flex-row-reverse flex-wrap gap-3">
                        {timeSlots.map((time, i) => {
                            const timeStr = time.toISOString();
                            const isSelected = selectedTime === timeStr;
                            const label = time.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
                            return (
                                <Pressable
                                    key={i}
                                    onPress={() => setSelectedTime(timeStr)}
                                    className={`px-4 py-2 rounded-xl border ${isSelected ? 'bg-black border-black dark:bg-white dark:border-white' : 'bg-white border-gray-200 dark:bg-black dark:border-zinc-800'}`}
                                >
                                    <Text className={isSelected ? 'text-white dark:text-black font-bold' : 'text-black dark:text-white'}>{label}</Text>
                                </Pressable>
                            );
                        })}
                    </View>
                </View>

                {/* Contact (Mock) */}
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
                    disabled={!selectedTime || isPending}
                    className={`p-4 rounded-2xl items-center flex-row justify-center gap-2 ${!selectedTime ? 'bg-gray-300 dark:bg-zinc-800' : 'bg-black dark:bg-white'}`}
                >
                    {isPending ? (
                        <ActivityIndicator color={!selectedTime ? "#000" : "#fff"} />
                    ) : (
                        <Text className={`text-lg font-bold ${!selectedTime ? 'text-gray-500' : 'text-white dark:text-black'}`}>
                            تأكيد الحجز
                        </Text>
                    )}
                </Pressable>
            </View>
        </View>
    );
}
