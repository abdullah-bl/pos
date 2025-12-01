import Icon from "@/components/ui/icons";
import { authClient } from "@/lib/auth-client";
import { router } from "expo-router";
import { useCallback, useRef, useState } from "react";
import {
    ActivityIndicator,
    Animated,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    Text,
    TextInput,
    View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function SignIn() {
    const { top, bottom } = useSafeAreaInsets();
    const [email, setEmail] = useState("");
    const [otp, setOtp] = useState<string[]>(new Array(6).fill(""));
    const [error, setError] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [step, setStep] = useState<"email" | "otp">("email");
    const [resendCountdown, setResendCountdown] = useState(0);

    const otpInputRefs = useRef<(TextInput | null)[]>([]);
    const fadeAnim = useRef(new Animated.Value(1)).current;

    const animateTransition = useCallback((callback: () => void) => {
        Animated.sequence([
            Animated.timing(fadeAnim, {
                toValue: 0,
                duration: 150,
                useNativeDriver: true,
            }),
            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 150,
                useNativeDriver: true,
            }),
        ]).start();
        setTimeout(callback, 150);
    }, [fadeAnim]);

    const startResendCountdown = useCallback(() => {
        setResendCountdown(60);
        const interval = setInterval(() => {
            setResendCountdown((prev) => {
                if (prev <= 1) {
                    clearInterval(interval);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);
    }, []);

    const formatEmail = (text: string) => {
        return text.replace(/[^a-zA-Z0-9@._-]/g, "").trim();
    };

    const isValidEmail = email.includes("@") && email.includes(".");

    const handleSendOTP = async () => {
        if (!email.trim()) {
            setError("Please enter your email");
            return;
        }
        if (!isValidEmail) {
            setError("Please enter a valid email");
            return;
        }

        setIsLoading(true);
        setError("");

        try {
            const { error } = await authClient.emailOtp.sendVerificationOtp({
                email: email.trim(),
                type: "sign-in",
            });

            if (error) {
                throw error;
            }

            animateTransition(() => {
                setStep("otp");
                setOtp(new Array(6).fill(""));
                startResendCountdown();
            });
        } catch (err) {
            console.error(err);
            setError("Failed to send code. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleResendOTP = async () => {
        if (resendCountdown > 0) return;

        setIsLoading(true);
        setError("");

        try {
            const { error } = await authClient.emailOtp.sendVerificationOtp({
                email: email.trim(),
                type: "sign-in",
            });

            if (error) {
                throw error;
            }

            startResendCountdown();
            setOtp(new Array(6).fill(""));
            otpInputRefs.current[0]?.focus();
        } catch (err) {
            console.error(err);
            setError("Failed to resend code. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleVerifyOTP = async (otpValue?: string) => {
        const otpString = otpValue || otp.join("");
        if (otpString.length !== 6) {
            setError("Please enter the complete 6-digit code");
            return;
        }

        setIsLoading(true);
        setError("");

        try {
            const { error } = await authClient.signIn.emailOtp({
                email: email.trim(),
                otp: otpString,
            });

            if (error) {
                throw error;
            }

            router.replace("/(app)/(tabs)");
        } catch (err) {
            console.error(err);
            setError("Invalid code. Please try again.");
            setOtp(new Array(6).fill(""));
            otpInputRefs.current[0]?.focus();
        } finally {
            setIsLoading(false);
        }
    };

    const handleOTPChange = (text: string, index: number) => {
        const sanitizedText = text.replace(/[^0-9]/g, "");

        if (sanitizedText.length > 1) {
            // Handle paste
            const pastedCode = sanitizedText.slice(0, 6);
            const newOtp = pastedCode.split("").concat(new Array(6 - pastedCode.length).fill(""));
            setOtp(newOtp);

            if (pastedCode.length === 6) {
                otpInputRefs.current[5]?.blur();
                handleVerifyOTP(pastedCode);
            } else {
                otpInputRefs.current[Math.min(pastedCode.length, 5)]?.focus();
            }
            return;
        }

        const newOtp = [...otp];
        newOtp[index] = sanitizedText;
        setOtp(newOtp);

        if (sanitizedText && index < 5) {
            otpInputRefs.current[index + 1]?.focus();
        } else if (sanitizedText && index === 5) {
            const otpString = newOtp.join("");
            if (otpString.length === 6) {
                otpInputRefs.current[5]?.blur();
                handleVerifyOTP(otpString);
            }
        }
    };

    const handleOTPKeyPress = (key: string, index: number) => {
        if (key === "Backspace" && !otp[index] && index > 0) {
            otpInputRefs.current[index - 1]?.focus();
        }
    };

    const handleBackToEmail = () => {
        animateTransition(() => {
            setStep("email");
            setOtp(new Array(6).fill(""));
            setError("");
        });
    };

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            className="bg-white dark:bg-black flex-1"
            style={{ paddingTop: top }}
        >
            {/* Header */}
            <View className="flex-row justify-between items-center px-4 py-2">
                <View className="flex-row items-center gap-3">
                    <Text className="text-3xl font-black text-black dark:text-white tracking-tight">
                        ShaSha
                    </Text>
                </View>
            </View>

            <Animated.View
                className="flex-1 justify-center px-6"
                style={{ opacity: fadeAnim }}
            >
                {step === "email" ? (
                    <View className="gap-8">
                        {/* Title */}
                        <View className="gap-3">
                            <Text className="text-sm font-semibold text-zinc-400 tracking-widest uppercase">
                                Welcome back
                            </Text>
                            <Text className="text-4xl font-black text-black dark:text-white tracking-tight">
                                Sign in to{"\n"}your account
                            </Text>
                        </View>

                        {/* Email Input */}
                        <View className="gap-3">
                            <Text className="text-sm font-medium text-zinc-500">
                                Email address
                            </Text>
                            <View className="relative">
                                <TextInput
                                    value={email}
                                    onChangeText={(text) => {
                                        setEmail(formatEmail(text));
                                        setError("");
                                    }}
                                    placeholder="you@example.com"
                                    placeholderTextColor="#9ca3af"
                                    keyboardType="email-address"
                                    autoCapitalize="none"
                                    autoComplete="email"
                                    autoFocus
                                    editable={!isLoading}
                                    className="bg-gray-50 dark:bg-zinc-900 px-5 py-4 pr-14 rounded-2xl text-black dark:text-white text-lg font-medium border-2 border-transparent focus:border-black dark:focus:border-white"
                                />
                                {isValidEmail && (
                                    <View className="absolute right-4 top-1/2 -translate-y-1/2">
                                        <View className="w-7 h-7 bg-emerald-500 rounded-full items-center justify-center">
                                            <Icon name="Check" size={16} color="#fff" weight="bold" />
                                        </View>
                                    </View>
                                )}
                            </View>
                            {error ? (
                                <Text className="text-sm text-red-500 font-medium">{error}</Text>
                            ) : null}
                        </View>

                        {/* Submit Button */}
                        <Pressable
                            onPress={handleSendOTP}
                            disabled={isLoading || !email.trim()}
                            className="bg-black dark:bg-white p-5 rounded-2xl flex-row items-center justify-center gap-3"
                            style={{ opacity: isLoading || !email.trim() ? 0.5 : 1 }}
                        >
                            {isLoading ? (
                                <ActivityIndicator color="#fff" />
                            ) : (
                                <>
                                    <Text className="text-base font-semibold text-white dark:text-black">
                                        Continue
                                    </Text>
                                    <Icon name="ArrowRight" size={20} color="#fff" weight="bold" />
                                </>
                            )}
                        </Pressable>
                    </View>
                ) : (
                    <View className="gap-8">
                        {/* Title */}
                        <View className="gap-3">
                            <Pressable
                                onPress={handleBackToEmail}
                                className="flex-row items-center gap-2 mb-2"
                            >
                                <Icon name="ArrowLeft" size={16} color="#71717a" weight="medium" />
                                <Text className="text-sm font-medium text-zinc-500">
                                    Change email
                                </Text>
                            </Pressable>
                            <Text className="text-4xl font-black text-black dark:text-white tracking-tight">
                                Check your{"\n"}inbox
                            </Text>
                            <Text className="text-base text-zinc-500 font-medium">
                                We sent a 6-digit code to{" "}
                                <Text className="text-black dark:text-white font-semibold">
                                    {email}
                                </Text>
                            </Text>
                        </View>

                        {/* OTP Input */}
                        <View className="gap-4">
                            <View className="flex-row justify-between gap-2">
                                {otp.map((digit, index) => (
                                    <TextInput
                                        key={index}
                                        ref={(ref) => {
                                            otpInputRefs.current[index] = ref;
                                        }}
                                        value={digit}
                                        onChangeText={(text) => handleOTPChange(text, index)}
                                        onKeyPress={({ nativeEvent }) =>
                                            handleOTPKeyPress(nativeEvent.key, index)
                                        }
                                        keyboardType="number-pad"
                                        maxLength={6}
                                        selectTextOnFocus
                                        editable={!isLoading}
                                        autoFocus={index === 0}
                                        autoComplete="sms-otp"
                                        textContentType="oneTimeCode"
                                        className={`flex-1 aspect-square max-w-14 text-center text-2xl font-bold rounded-xl border-2 ${digit
                                            ? "border-black dark:border-white bg-gray-50 dark:bg-zinc-900"
                                            : "border-gray-200 dark:border-zinc-800 bg-gray-50 dark:bg-zinc-900"
                                            } ${error ? "border-red-500" : ""} text-black dark:text-white`}
                                    />
                                ))}
                            </View>
                            {error ? (
                                <Text className="text-sm text-red-500 font-medium text-center">
                                    {error}
                                </Text>
                            ) : null}
                        </View>

                        {/* Resend */}
                        <View className="items-center">
                            {resendCountdown > 0 ? (
                                <Text className="text-sm text-zinc-500 font-medium">
                                    Resend code in{" "}
                                    <Text className="text-black dark:text-white font-semibold">
                                        {resendCountdown}s
                                    </Text>
                                </Text>
                            ) : (
                                <Pressable
                                    onPress={handleResendOTP}
                                    disabled={isLoading}
                                    className="py-2 px-4"
                                >
                                    <Text className="text-sm font-semibold text-black dark:text-white underline">
                                        Resend code
                                    </Text>
                                </Pressable>
                            )}
                        </View>

                        {/* Verify Button */}
                        <Pressable
                            onPress={() => handleVerifyOTP()}
                            disabled={isLoading || otp.join("").length !== 6}
                            className="bg-black dark:bg-white p-5 rounded-2xl flex-row items-center justify-center gap-3"
                            style={{ opacity: isLoading || otp.join("").length !== 6 ? 0.5 : 1 }}
                        >
                            {isLoading ? (
                                <ActivityIndicator color="#fff" />
                            ) : (
                                <>
                                    <Text className="text-base font-semibold text-white dark:text-black">
                                        Verify & Sign In
                                    </Text>
                                    <Icon name="ArrowRight" size={20} color="#fff" weight="bold" />
                                </>
                            )}
                        </Pressable>
                    </View>
                )}
            </Animated.View>

            {/* Footer */}
            <View
                className="px-6 py-4 flex-row justify-center items-center gap-2"
                style={{ paddingBottom: bottom + 16 }}
            >
                <Text className="text-base text-zinc-500">
                    Don't have an account?
                </Text>
                <Pressable onPress={() => router.push("/(auth)/sign-up")}>
                    <Text className="text-base font-semibold text-black dark:text-white underline">
                        Sign up
                    </Text>
                </Pressable>
            </View>
        </KeyboardAvoidingView>
    );
}
