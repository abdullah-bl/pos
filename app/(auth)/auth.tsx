import { Platform } from "react-native";
import Icon from "@/components/ui/icons";
import { useSignIn, useSignUp } from "@clerk/clerk-expo";
import { router } from "expo-router";
import { useCallback, useRef, useState } from "react";
import {
    ActivityIndicator,
    Animated,
    Pressable,
    Text,
    TextInput,
    View,
} from "react-native";
import { KeyboardAvoidingView } from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function Auth() {
    const { top } = useSafeAreaInsets();
    const { signIn, isLoaded: isSignInLoaded } = useSignIn();
    const { signUp, isLoaded: isSignUpLoaded } = useSignUp();
    
    const [showOtp, setShowOtp] = useState(false);
    const [flowType, setFlowType] = useState<"signIn" | "signUp" | null>(null);
    
    const [email, setEmail] = useState("");
    const [otp, setOtp] = useState<string[]>(new Array(6).fill(""));
    const [error, setError] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [resendCountdown, setResendCountdown] = useState(0);

    const otpInputRefs = useRef<(TextInput | null)[]>([]);
    const fadeAnim = useRef(new Animated.Value(1)).current;

    const animateTransition = useCallback((callback: () => void) => {
        Animated.sequence([
            Animated.timing(fadeAnim, { toValue: 0, duration: 150, useNativeDriver: true }),
            Animated.timing(fadeAnim, { toValue: 1, duration: 150, useNativeDriver: true }),
        ]).start();
        setTimeout(callback, 150);
    }, [fadeAnim]);

    const startResendCountdown = useCallback(() => {
        setResendCountdown(60);
        const interval = setInterval(() => {
            setResendCountdown((prev) => {
                if (prev <= 1) { clearInterval(interval); return 0; }
                return prev - 1;
            });
        }, 1000);
    }, []);

    const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    const handleContinue = async () => {
        if (!isSignInLoaded || !signIn || !isSignUpLoaded || !signUp) return;
        if (!isValidEmail) { setError("البريد الإلكتروني غير صحيح"); return; }
        
        setIsLoading(true); setError("");
        
        try {
            // Assume user exists and attempt sign in
            await signIn.create({ identifier: email, strategy: "email_code" });
            setFlowType("signIn");
            animateTransition(() => { setShowOtp(true); setOtp(new Array(6).fill("")); startResendCountdown(); });
        } catch (err: any) {
            // If user doesn't exist, create an account
            if (err.errors?.[0]?.code === "form_identifier_not_found") {
                try {
                    await signUp.create({ emailAddress: email });
                    await signUp.prepareEmailAddressVerification({ strategy: "email_code" });
                    setFlowType("signUp");
                    animateTransition(() => { setShowOtp(true); setOtp(new Array(6).fill("")); startResendCountdown(); });
                } catch (signUpErr: any) {
                    setError(signUpErr.errors?.[0]?.message || "فشل إنشاء الحساب");
                }
            } else {
                setError(err.errors?.[0]?.message || "فشل إرسال الرمز");
            }
        } finally { 
            setIsLoading(false); 
        }
    };

    const handleResendOTP = async () => {
        if (resendCountdown > 0) return;
        
        setIsLoading(true); setError("");
        try {
            if (flowType === "signIn" && isSignInLoaded && signIn) {
                await signIn.create({ identifier: email, strategy: "email_code" });
            } else if (flowType === "signUp" && isSignUpLoaded && signUp) {
                await signUp.prepareEmailAddressVerification({ strategy: "email_code" });
            }
            startResendCountdown();
            setOtp(new Array(6).fill(""));
            otpInputRefs.current[0]?.focus();
        } catch (err: any) {
            setError(err.errors?.[0]?.message || "فشل إعادة الإرسال");
        } finally { setIsLoading(false); }
    };

    const handleVerifyOTP = async (otpValue?: string) => {
        const otpString = otpValue || otp.join("");
        if (otpString.length !== 6) { setError("الرجاء إدخال الرمز المكون من 6 أرقام"); return; }

        setIsLoading(true); setError("");
        try {
            if (flowType === "signIn") {
                if (!isSignInLoaded || !signIn) return;
                const result = await signIn.attemptFirstFactor({ 
                    strategy: "email_code", 
                    code: otpString 
                });
                if (result.status === "complete") completeAuth();
            } else if (flowType === "signUp") {
                if (!isSignUpLoaded || !signUp) return;
                const result = await signUp.attemptEmailAddressVerification({ code: otpString });
                if (result.status === "complete") completeAuth();
            }
        } catch (err: any) {
            setError(err.errors?.[0]?.message || "الرمز غير صحيح");
            setOtp(new Array(6).fill(""));
            otpInputRefs.current[0]?.focus();
        } finally { 
            setIsLoading(false); 
        }
    };

    const completeAuth = () => {
        router.replace("/");
    };

    const handleOTPChange = (text: string, index: number) => {
        const sanitizedText = text.replace(/[^0-9]/g, "");
        if (sanitizedText.length > 1) {
            const pastedCode = sanitizedText.slice(0, 6);
            const newOtp = pastedCode.split("").concat(new Array(6 - pastedCode.length).fill(""));
            setOtp(newOtp);
            if (pastedCode.length === 6) { otpInputRefs.current[5]?.blur(); handleVerifyOTP(pastedCode); }
            else { otpInputRefs.current[Math.min(pastedCode.length, 5)]?.focus(); }
            return;
        }
        const newOtp = [...otp]; newOtp[index] = sanitizedText; setOtp(newOtp);
        if (sanitizedText && index < 5) otpInputRefs.current[index + 1]?.focus();
        else if (sanitizedText && index === 5) {
            const otpString = newOtp.join("");
            if (otpString.length === 6) { otpInputRefs.current[5]?.blur(); handleVerifyOTP(otpString); }
        }
    };

    const handleOTPKeyPress = (key: string, index: number) => {
        if (key === "Backspace" && !otp[index] && index > 0) otpInputRefs.current[index - 1]?.focus();
    };

    const handleBack = () => {
        animateTransition(() => { 
            setShowOtp(false); 
            setOtp(new Array(6).fill("")); 
            setError(""); 
            setFlowType(null);
        });
    };

    return (
        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} className="bg-white dark:bg-black flex-1" style={{ paddingTop: top }}>
            <Animated.View className="flex-1 justify-center px-6" style={{ opacity: fadeAnim }}>
                {!showOtp ? (
                    <View className="gap-6">
                        <View className="gap-3 items-end">
                            <Text className="text-sm font-semibold text-zinc-400 tracking-widest uppercase">أهلاً بك</Text>
                            <Text className="text-4xl font-black text-black dark:text-white tracking-tight text-right">
                                المتابعة باستخدام البريد الإلكتروني
                            </Text>
                        </View>

                        <View className="gap-3">
                            <Text className="text-sm font-medium text-zinc-500 text-right">البريد الإلكتروني</Text>
                            <TextInput 
                                value={email} 
                                onChangeText={(text) => { setEmail(text); setError(""); }} 
                                placeholder="email@example.com" 
                                keyboardType="email-address" 
                                autoCapitalize="none" 
                                autoComplete="email"
                                style={{ textAlign: 'right' }} 
                                className="bg-gray-50 dark:bg-zinc-900 px-5 py-4 rounded-2xl text-black dark:text-white text-lg font-medium border-2 border-transparent focus:border-black dark:focus:border-white" 
                            />
                        </View>

                        {error ? <Text className="text-sm text-red-500 font-medium text-right">{error}</Text> : null}

                        <Pressable onPress={handleContinue} disabled={isLoading} className="bg-black dark:bg-white p-5 rounded-2xl flex-row items-center justify-center gap-3 mt-4" style={{ opacity: isLoading ? 0.5 : 1 }}>
                            {isLoading ? <ActivityIndicator color="#fff" /> : (
                                <>
                                    <Text className="text-base font-semibold text-white dark:text-black">متابعة</Text>
                                    <Icon name="ArrowLeft" size={20} color="#fff" weight="bold" />
                                </>
                            )}
                        </Pressable>
                    </View>
                ) : (
                    <View className="gap-8">
                        <View className="gap-3 items-end">
                            <Pressable onPress={handleBack} className="flex-row items-center gap-2 mb-2">
                                <Text className="text-sm font-medium text-zinc-500">رجوع</Text>
                                <Icon name="ArrowRight" size={16} color="#71717a" weight="medium" />
                            </Pressable>
                            <Text className="text-4xl font-black text-black dark:text-white tracking-tight text-right">تحقق من{"\n"}الرسائل</Text>
                            <Text className="text-base text-zinc-500 font-medium text-right">
                                أرسلنا رمزاً مكوناً من 6 أرقام إلى{"\n"}
                                <Text className="text-black dark:text-white font-semibold">
                                    {email}
                                </Text>
                            </Text>
                        </View>

                        <View className="gap-4">
                            <View className="flex-row justify-between gap-2 direction-ltr">
                                {otp.map((digit, index) => (
                                    <TextInput
                                        key={index}
                                        ref={(ref) => { otpInputRefs.current[index] = ref; }}
                                        value={digit}
                                        onChangeText={(text) => handleOTPChange(text, index)}
                                        onKeyPress={({ nativeEvent }) => handleOTPKeyPress(nativeEvent.key, index)}
                                        keyboardType="number-pad"
                                        maxLength={6}
                                        selectTextOnFocus
                                        editable={!isLoading}
                                        autoFocus={index === 0}
                                        autoComplete="sms-otp"
                                        textContentType="oneTimeCode"
                                        className={`flex-1 aspect-square max-w-14 text-center text-2xl font-bold rounded-xl border-2 ${digit ? "border-black dark:border-white bg-gray-50 dark:bg-zinc-900" : "border-gray-200 dark:border-zinc-800 bg-gray-50 dark:bg-zinc-900"} ${error ? "border-red-500" : ""} text-black dark:text-white`}
                                    />
                                ))}
                            </View>
                            {error ? <Text className="text-sm text-red-500 font-medium text-center">{error}</Text> : null}
                        </View>

                        <View className="items-center">
                            {resendCountdown > 0 ? (
                                <Text className="text-sm text-zinc-500 font-medium">
                                    إعادة الإرسال بعد <Text className="text-black dark:text-white font-semibold">{resendCountdown} ث</Text>
                                </Text>
                            ) : (
                                <Pressable onPress={handleResendOTP} disabled={isLoading} className="py-2 px-4">
                                    <Text className="text-sm font-semibold text-black dark:text-white underline">أعد إرسال الرمز</Text>
                                </Pressable>
                            )}
                        </View>

                        <Pressable onPress={() => handleVerifyOTP()} disabled={isLoading || otp.join("").length !== 6} className="bg-black dark:bg-white p-5 rounded-2xl flex-row items-center justify-center gap-3" style={{ opacity: isLoading || otp.join("").length !== 6 ? 0.5 : 1 }}>
                            {isLoading ? <ActivityIndicator color="#fff" /> : (
                                <>
                                    <Text className="text-base font-semibold text-white dark:text-black">تحقق</Text>
                                    <Icon name="ArrowLeft" size={20} color="#fff" weight="bold" />
                                </>
                            )}
                        </Pressable>
                    </View>
                )}
            </Animated.View>
        </KeyboardAvoidingView>
    );
}