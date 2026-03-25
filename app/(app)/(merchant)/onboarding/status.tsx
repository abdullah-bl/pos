import Icon from '@/components/ui/icons';
import { authClient } from '@/lib/auth-client';
// import { trpc } from '@/lib/trpc';
import { api } from '@/convex/_generated/api';
import { useQuery } from 'convex/react';
import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

export default function MerchantOnboardingStatus() {
    const { data: session } = authClient.useSession();
    const profile = useQuery(api.merchants.queries.getProfile);

    const status = profile?.status;

    const handleRefresh = async () => {
        // Convex updates automatically. We just check status.
        if (profile?.status === 'active' || profile?.status === 'verified') {
            router.replace('/(app)/(merchant)/(tabs)');
        }
    };

    return (
        <View className="flex-1 items-center justify-center bg-white dark:bg-black p-6 gap-6">
            <View className="items-center gap-4">
                <View className="bg-zinc-100 dark:bg-zinc-900 p-6 rounded-full">
                    <Icon name="Clock" size={48} color={status === 'rejected' ? '#ef4444' : '#f59e0b'} />
                </View>
                <Text className="text-2xl font-bold text-black dark:text-white text-center">
                    {status === 'rejected' ? 'تم رفض الطلب' : 'طلبك قيد المراجعة'}
                </Text>
                <Text className="text-center text-zinc-500 max-w-xs">
                    {status === 'rejected'
                        ? 'نعتذر، لم يتم قبول طلبك لانضمامك كشريك. يرجى التواصل مع الدعم الفني للمزيد من التفاصيل.'
                        : 'شكراً لتسجيلك! يقوم فريقنا حالياً بمراجعة بيانات منشأتك. سيتم تفعيل حسابك قريباً.'}
                </Text>
            </View>

            <Pressable
                onPress={handleRefresh}
                className="bg-black dark:bg-white py-3 px-6 rounded-xl"
            >
                <Text className="text-white dark:text-black font-semibold">تحديث الحالة</Text>
            </Pressable>

            <Pressable
                onPress={async () => {
                    await authClient.signOut();
                    router.replace('/(auth)/sign-in');
                }}
            >
                <Text className="text-zinc-500 font-medium text-sm">تسجيل الخروج</Text>
            </Pressable>
        </View>
    );
}
