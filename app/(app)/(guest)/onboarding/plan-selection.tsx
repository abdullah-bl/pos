import Icon from "@/components/ui/icons";
import { router } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const PLANS = [
    {
        id: "free",
        name: "Free",
        price: "$0",
        features: ["Basic features", "Limited storage", "Community support"],
        recommended: false,
    },
    {
        id: "pro",
        name: "Pro",
        price: "$9.99/mo",
        features: ["All features", "Unlimited storage", "Priority support", "Advanced analytics"],
        recommended: true,
    },
];

export default function PlanSelection() {
    const [selectedPlan, setSelectedPlan] = useState("free");
    const { top } = useSafeAreaInsets();


    const handleComplete = async () => {
        // TODO: Save selected plan to backend
        router.replace(`/(app)/(customer)/(tabs)`);
    };

    return (
        <ScrollView
            showsVerticalScrollIndicator={false}
            style={{ paddingTop: top }}
            className="flex-1 bg-white dark:bg-black" contentContainerClassName="p-6 gap-6">
            <View className="gap-2">
                <Text className="text-3xl font-bold text-black dark:text-white">
                    Choose your plan
                </Text>
                <Text className="text-base text-gray-500 dark:text-gray-400">
                    Start free, upgrade anytime.
                </Text>
            </View>

            <View className="gap-4">
                {PLANS.map((plan) => (
                    <Pressable
                        key={plan.id}
                        onPress={() => setSelectedPlan(plan.id)}
                        className={`p-5 rounded-2xl border-2 ${selectedPlan === plan.id
                            ? "border-black dark:border-white bg-gray-50 dark:bg-gray-900"
                            : "border-gray-200 dark:border-gray-700"
                            }`}
                    >
                        <View className="flex-row items-center justify-between mb-3">
                            <View className="flex-row items-center gap-2">
                                <Text className="text-xl font-bold text-black dark:text-white">
                                    {plan.name}
                                </Text>
                                {plan.recommended && (
                                    <View className="bg-black dark:bg-white px-2 py-1 rounded-full">
                                        <Text className="text-xs font-semibold text-white dark:text-black">
                                            Popular
                                        </Text>
                                    </View>
                                )}
                            </View>
                            <Text className="text-lg font-semibold text-black dark:text-white">
                                {plan.price}
                            </Text>
                        </View>
                        <View className="gap-2">
                            {plan.features.map((feature, i) => (
                                <View key={i} className="flex-row items-center gap-2">
                                    <Icon name="Check" size={16} color={selectedPlan === plan.id ? "#000" : "#999"} />
                                    <Text className="text-sm text-gray-600 dark:text-gray-400">
                                        {feature}
                                    </Text>
                                </View>
                            ))}
                        </View>
                    </Pressable>
                ))}
            </View>

            <Pressable
                onPress={handleComplete}
                className="bg-black dark:bg-white p-5 rounded-2xl flex-row items-center justify-center gap-3"
            >
                <Text className="text-base font-semibold text-white dark:text-black">
                    Get Started
                </Text>
                <Icon name="ArrowRight" size={20} color="#fff" weight="bold" />
            </Pressable>

            <Pressable onPress={handleComplete} className="items-center">
                <Text className="text-sm text-gray-500 dark:text-gray-400 underline">
                    Skip for now
                </Text>
            </Pressable>
        </ScrollView>
    );
}
