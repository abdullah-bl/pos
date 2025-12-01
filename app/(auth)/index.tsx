import Icon from "@/components/ui/icons";
import { useOnboardingStore } from "@/stores/onboarding-store";
import { useCallback, useRef, useState } from "react";
import {
    Dimensions,
    Pressable,
    ScrollView,
    Text,
    useColorScheme,
    View
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

const steps = [
    {
        icon: "Tv" as const,
        title: "Your screens,\neverywhere.",
        subtitle: "01",
    },
    {
        icon: "Grid3x3" as const,
        title: "Organize\nwith ease.",
        subtitle: "02",
    },
    {
        icon: "Send" as const,
        title: "Publish\ninstantly.",
        subtitle: "03",
    },
];

export default function Onboarding() {
    const { setIsOnboardingCompleted } = useOnboardingStore();
    const [currentStep, setCurrentStep] = useState(0);
    const { top, bottom } = useSafeAreaInsets();
    const scrollViewRef = useRef<ScrollView>(null);
    const colorScheme = useColorScheme();
    const isDark = colorScheme === "dark";

    const bgColor = isDark ? "#000" : "#fff";
    const textColor = isDark ? "#fff" : "#000";
    const mutedColor = isDark ? "rgba(255,255,255,0.4)" : "rgba(0,0,0,0.35)";

    const handleScroll = useCallback(
        (event: any) => {
            const offsetX = event.nativeEvent.contentOffset.x;
            const step = Math.round(offsetX / SCREEN_WIDTH);
            if (step !== currentStep && step >= 0 && step < steps.length) {
                setCurrentStep(step);
            }
        },
        [currentStep]
    );

    const handleNext = useCallback(() => {
        if (currentStep < steps.length - 1) {
            scrollViewRef.current?.scrollTo({
                x: (currentStep + 1) * SCREEN_WIDTH,
                animated: true,
            });
            setCurrentStep(currentStep + 1);
        } else {
            setIsOnboardingCompleted(true);
        }
    }, [currentStep, setIsOnboardingCompleted]);

    const handleSkip = useCallback(() => {
        setIsOnboardingCompleted(true);
    }, [setIsOnboardingCompleted]);

    const isLastStep = currentStep === steps.length - 1;

    return (
        <View style={{ flex: 1, backgroundColor: bgColor, paddingTop: top }}>
            {/* Header */}
            <View
                className="flex-row justify-between items-center px-4"
            >
                <Text
                    className="text-4xl font-bold text-black dark:text-white"
                >
                    ShaSha
                </Text>
                <Pressable onPress={handleSkip}><Text className="text-sm text-gray-500">Skip</Text></Pressable>
            </View>

            <ScrollView
                className="flex-1"
                ref={scrollViewRef}
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                onScroll={handleScroll}
                scrollEventThrottle={16}
                decelerationRate="fast"
                style={{ flex: 1 }}
            >
                {steps.map((step, index) => (
                    <View
                        key={index}
                        style={{
                            width: SCREEN_WIDTH,
                            paddingHorizontal: 24,
                            justifyContent: "center",
                        }}
                    >
                        {/* Step Number */}
                        <Text
                            className="text-sm text-gray-500 mb-4 font-semibold tracking-widest"
                        >
                            {step.subtitle}
                        </Text>

                        {/* Icon */}
                        <View
                            className="w-20 h-20 overflow-hidden rounded-lg bg-black dark:bg-white items-center justify-center mb-4"
                            style={{
                                width: 80,
                                height: 80,
                                borderRadius: 24,
                                backgroundColor: textColor,
                                alignItems: "center",
                                justifyContent: "center",
                                marginBottom: 40,
                            }}
                        >
                            <Icon
                                name={step.icon}
                                size={36}
                                color={bgColor}
                                weight="regular"
                            />
                        </View>

                        {/* Title */}
                        <Text
                            className="text-5xl font-black text-black dark:text-white tracking-tight"
                        >
                            {step.title}
                        </Text>
                    </View>
                ))}
            </ScrollView>

            {/* Bottom Controls */}
            <View
                className="px-4 py-8 gap-8"
            >
                {/* Progress Indicator */}
                <View
                    className="flex-row gap-8"
                    style={{
                        flexDirection: "row",
                        gap: 8,
                    }}
                >
                    {steps.map((_, index) => (
                        <View
                            key={index}
                            style={{
                                height: 3,
                                flex: index === currentStep ? 2 : 1,
                                backgroundColor:
                                    index === currentStep
                                        ? textColor
                                        : isDark
                                            ? "rgba(255,255,255,0.15)"
                                            : "rgba(0,0,0,0.1)",
                                borderRadius: 2,
                            }}
                        />
                    ))}
                </View>

                {/* Action Button */}
                <Pressable
                    onPress={handleNext}
                    className="bg-black dark:bg-white p-5 rounded-lg flex-row items-center justify-center gap-2"
                >
                    <Text
                        className="text-base font-semibold text-white dark:text-black"
                    >
                        {isLastStep ? "Get Started" : "Continue"}
                    </Text>
                    <Icon
                        name={isLastStep ? "ArrowRight" : "ArrowRight"}
                        size={20}
                        color={bgColor}
                        weight="bold"
                    />
                </Pressable>
            </View>
        </View>
    );
}
