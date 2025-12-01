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

export default function SignUp() {
    const { top, bottom } = useSafeAreaInsets();
    const [email, setEmail] = useState("");
    const [name, setName] = useState("");
    const [otp, setOtp] = useState<string[]>(new Array(6).fill(""));
    const [error, setError] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [step, setStep] = useState<"details" | "otp">("details");
    const [resendCountdown, setResendCountdown] = useState(0);

    const otpInputRefs = useRef<(TextInput | null)[]>([]);
    const emailInputRef = useRef<TextInput>(null);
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
    const isValidName = name.trim().length >= 2;

    const handleSendOTP = async () => {
        if (!name.trim()) {
            setError("Please enter your name");
            return;
        }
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
            // Use "sign-in" type since signIn.emailOtp verifies against sign-in OTPs
            const { data, error } = await authClient.emailOtp.sendVerificationOtp({
                email: email.trim(),
                type: "sign-in",
            });

            if (error) {
                console.error("Send OTP error:", error);
                throw error;
            }

            console.log("Send OTP success:", data);
            animateTransition(() => {
                setStep("otp");
                setOtp(new Array(6).fill(""));
                startResendCountdown();
            });
        } catch (err: any) {
            console.error("Failed to send OTP:", err);
            const errorMessage = err?.message || "Failed to send code. Please try again.";
            setError(errorMessage);
        } finally {
            setIsLoading(false);
        }
    };

    const handleResendOTP = async () => {
        if (resendCountdown > 0) return;

        setIsLoading(true);
        setError("");

        try {
            // Use "sign-in" type to match initial OTP send
            const { data, error } = await authClient.emailOtp.sendVerificationOtp({
                email: email.trim(),
                type: "sign-in",
            });

            if (error) {
                console.error("Resend OTP error:", error);
                throw error;
            }

            console.log("Resend OTP success:", data);
            startResendCountdown();
            setOtp(new Array(6).fill(""));
            otpInputRefs.current[0]?.focus();
        } catch (err: any) {
            console.error("Failed to resend OTP:", err);
            const errorMessage = err?.message || "Failed to resend code. Please try again.";
            setError(errorMessage);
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
            // Sign in with email OTP
            const { error: signInError } = await authClient.signIn.emailOtp({
                email: email.trim(),
                otp: otpString,
            });

            if (signInError) {
                throw signInError;
            }

            // Update user's name after successful sign-in
            const { error: updateError } = await authClient.updateUser({
                name: name.trim(),
            });

            if (updateError) {
                console.error("Failed to update user name:", updateError);
                // Don't block sign-up if name update fails, user can update later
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

    const handleBackToDetails = () => {
        animateTransition(() => {
            setStep("details");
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

                <Pressable
                    onPress={() => router.back()}
                    className="items-center justify-center"
                >
                    <Icon name="ArrowLeft" size={20} color="#71717a" weight="medium" />
                </Pressable>
            </View>

            <Animated.View
                className="flex-1 justify-center px-6"
                style={{ opacity: fadeAnim }}
            >
                {step === "details" ? (
                    <View className="gap-8">
                        {/* Title */}
                        <View className="gap-3">
                            <Text className="text-sm font-semibold text-zinc-400 tracking-widest uppercase">
                                Get started
                            </Text>
                            <Text className="text-4xl font-black text-black dark:text-white tracking-tight">
                                Create your{"\n"}account
                            </Text>
                        </View>

                        {/* Name Input */}
                        <View className="gap-6">
                            <View className="gap-3">
                                <Text className="text-sm font-medium text-zinc-500">
                                    Your name
                                </Text>
                                <View className="relative">
                                    <TextInput
                                        value={name}
                                        onChangeText={(text) => {
                                            setName(text);
                                            setError("");
                                        }}
                                        placeholder="Enter your name"
                                        placeholderTextColor="#9ca3af"
                                        autoCapitalize="words"
                                        autoComplete="name"
                                        autoFocus
                                        editable={!isLoading}
                                        returnKeyType="next"
                                        onSubmitEditing={() => emailInputRef.current?.focus()}
                                        blurOnSubmit={false}
                                        className="bg-gray-50 dark:bg-zinc-900 px-5 py-4 pr-14 rounded-2xl text-black dark:text-white text-lg font-medium border-2 border-transparent focus:border-black dark:focus:border-white"
                                    />
                                    {isValidName && (
                                        <View className="absolute right-4 top-1/2 -translate-y-1/2">
                                            <View className="w-7 h-7 bg-emerald-500 rounded-full items-center justify-center">
                                                <Icon name="Check" size={16} color="#fff" weight="bold" />
                                            </View>
                                        </View>
                                    )}
                                </View>
                            </View>

                            {/* Email Input */}
                            <View className="gap-3">
                                <Text className="text-sm font-medium text-zinc-500">
                                    Email address
                                </Text>
                                <View className="relative">
                                    <TextInput
                                        ref={emailInputRef}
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
                                        editable={!isLoading}
                                        returnKeyType="go"
                                        onSubmitEditing={handleSendOTP}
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
                            </View>

                            {error ? (
                                <Text className="text-sm text-red-500 font-medium">{error}</Text>
                            ) : null}
                        </View>

                        {/* Submit Button */}
                        <Pressable
                            onPress={handleSendOTP}
                            disabled={isLoading || !email.trim() || !name.trim()}
                            className="bg-black dark:bg-white p-5 rounded-2xl flex-row items-center justify-center gap-3"
                            style={{ opacity: isLoading || !email.trim() || !name.trim() ? 0.5 : 1 }}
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

                        {/* Terms */}
                        <Text className="text-xs text-zinc-400 text-center leading-5">
                            By continuing, you agree to our{" "}
                            <Text className="text-black dark:text-white font-medium">
                                Terms of Service
                            </Text>{" "}
                            and{" "}
                            <Text className="text-black dark:text-white font-medium">
                                Privacy Policy
                            </Text>
                        </Text>
                    </View>
                ) : (
                    <View className="gap-8">
                        {/* Title */}
                        <View className="gap-3">
                            <Pressable
                                onPress={handleBackToDetails}
                                className="flex-row items-center gap-2 mb-2"
                            >
                                <Icon name="ArrowLeft" size={16} color="#71717a" weight="medium" />
                                <Text className="text-sm font-medium text-zinc-500">
                                    Back
                                </Text>
                            </Pressable>
                            <Text className="text-4xl font-black text-black dark:text-white tracking-tight">
                                Verify your{"\n"}email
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
                                        Create Account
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
                    Already have an account?
                </Text>
                <Pressable onPress={() => router.push("/(auth)/sign-in")}>
                    <Text className="text-base font-semibold text-black dark:text-white underline">
                        Sign in
                    </Text>
                </Pressable>
            </View>
        </KeyboardAvoidingView>
    );
}
