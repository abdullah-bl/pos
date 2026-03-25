import { authClient } from '@/lib/auth-client';
// import { trpc } from '@/lib/trpc';
import { api } from '@/convex/_generated/api';
import { useMutation } from 'convex/react';
import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, Text, TextInput, View } from 'react-native';

export default function MerchantOnboardingForm() {
    const { data: session } = authClient.useSession();
    const createRestaurant = useMutation(api.restaurant.create);
    const submitApplication = useMutation(api.merchants.mutations.submitApplication);
    const [isPending, setIsPending] = useState(false); // Manual pending state handling


    const [form, setForm] = useState({
        name: '',
        category: '',
        location: '',
        description: ''
    });

    const handleSubmit = async () => {
        if (!form.name || !form.category || !form.location) {
            Alert.alert("خطأ", "الرجاء تعبئة جميع الحقول المطلوبة");
            return;
        }

        if (!session?.user?.id) return;

        try {
            setIsPending(true);
            await createRestaurant({
                ...form,
            });

            // update status to pending via secure server mutation
            await submitApplication();

            // We don't need to refresh session as status is now in merchant collection
            // Redirect to status page which will fetch fresh data via tRPC
            router.replace("/(app)/(merchant)/onboarding/status");
        } catch (error) {
            console.error(error);
            Alert.alert("خطأ", "حدث خطأ أثناء إنشاء الحساب. الرجاء المحاولة مرة أخرى.");
        } finally {
            setIsPending(false);
        }
    };

    return (
        <ScrollView contentContainerStyle={{ flexGrow: 1 }} className="bg-white dark:bg-black p-6">
            <View className="max-w-md mx-auto w-full gap-6 pt-10">
                <View>
                    <Text className="text-3xl font-black text-black dark:text-white text-right mb-2">
                        سجل منشأتك
                    </Text>
                    <Text className="text-zinc-500 text-right">
                        أدخل بيانات مطعمك أو مقهاك للبدء في إدارة الطوابير والحجوزات
                    </Text>
                </View>

                <View className="gap-4">
                    <View className="gap-2">
                        <Text className="text-right font-medium text-black dark:text-white">اسم المنشأة *</Text>
                        <TextInput
                            value={form.name}
                            onChangeText={t => setForm(f => ({ ...f, name: t }))}
                            placeholder="مثال: مطعم كبسة"
                            placeholderTextColor="#9ca3af"
                            className="bg-zinc-100 dark:bg-zinc-900 p-4 rounded-xl text-right text-black dark:text-white"
                        />
                    </View>

                    <View className="gap-2">
                        <Text className="text-right font-medium text-black dark:text-white">التصنيف *</Text>
                        <TextInput
                            value={form.category}
                            onChangeText={t => setForm(f => ({ ...f, category: t }))}
                            placeholder="مثال: مطعم شعبي، مقهى مختص"
                            placeholderTextColor="#9ca3af"
                            className="bg-zinc-100 dark:bg-zinc-900 p-4 rounded-xl text-right text-black dark:text-white"
                        />
                    </View>

                    <View className="gap-2">
                        <Text className="text-right font-medium text-black dark:text-white">الموقع (المدينة/الحي) *</Text>
                        <TextInput
                            value={form.location}
                            onChangeText={t => setForm(f => ({ ...f, location: t }))}
                            placeholder="مثال: الرياض، حي النرجس"
                            placeholderTextColor="#9ca3af"
                            className="bg-zinc-100 dark:bg-zinc-900 p-4 rounded-xl text-right text-black dark:text-white"
                        />
                    </View>

                    <View className="gap-2">
                        <Text className="text-right font-medium text-black dark:text-white">وصف مختصر</Text>
                        <TextInput
                            value={form.description}
                            onChangeText={t => setForm(f => ({ ...f, description: t }))}
                            placeholder="اكتب وصفاً موجزاً عن ما تقدمه..."
                            placeholderTextColor="#9ca3af"
                            multiline
                            numberOfLines={3}
                            className="bg-zinc-100 dark:bg-zinc-900 p-4 rounded-xl text-right text-black dark:text-white min-h-[100px]"
                            style={{ textAlignVertical: 'top' }}
                        />
                    </View>
                </View>

                <Pressable
                    onPress={handleSubmit}
                    disabled={isPending}
                    className="bg-black dark:bg-white p-4 rounded-xl items-center mt-4"
                    style={{ opacity: isPending ? 0.7 : 1 }}
                >
                    {isPending ? (
                        <ActivityIndicator color="white" />
                    ) : (
                        <Text className="text-white dark:text-black font-bold text-lg">
                            تسجيل المنشأة
                        </Text>
                    )}
                </Pressable>
            </View>
        </ScrollView>
    );
}
