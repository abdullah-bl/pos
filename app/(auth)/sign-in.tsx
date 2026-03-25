import Icon from "@/components/ui/icons";
import { api } from "@/convex/_generated/api";
import { useAuthFlowStore } from "@/stores/auth-flow-store";
import { useSignIn, useSignUp } from "@clerk/clerk-expo";
import { useMutation } from "convex/react";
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

type AuthMethod = "phone" | "email";

export default function SignIn() {
    const { top } = useSafeAreaInsets();
    const { signIn, isLoaded: isSignInLoaded } = useSignIn();
    const { signUp, isLoaded: isSignUpLoaded } = useSignUp();
    
    const [authMethod, setAuthMethod] = useState<AuthMethod>("phone");
    const [showOtp, setShowOtp] = useState(false);
    const [isSignUpMode, setIsSignUpMode] = useState(false);
    
    const [phone, setPhone] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [otp, setOtp] = useState<string[]>(new Array(6).fill(""));
    const [error, setError] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [resendCountdown, setResendCountdown] = useState(0);
    
    const [isPartnerMode, setIsPartnerMode] = useState(false);
    const becomeMerchant = useMutation(api.user.becomeMerchant);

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

    const formatPhone = (text: string) => text.replace(/[^0-9+]/g, "").trim();
    const getE164Number = (phone: string) => {
        const cleaned = phone.replace(/[^0-9+]/g, "").trim();
        if (cleaned.startsWith("05") && cleaned.length === 10) return `+966${cleaned.substring(1)}`;
        if (cleaned.startsWith("5") && cleaned.length === 9) return `+966${cleaned}`;
        if (cleaned.startsWith("+")) return cleaned;
        return cleaned;
    };

    const isValidPhone = phone.length >= 9;
    const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    const isValidPassword = password.length >= 8;

    const handleContinue = async () => {
        if (authMethod === "phone") {
            if (!isValidPhone) { setError("رقم الجوال غير صحيح"); return; }
            if (!isSignInLoaded || !signIn) return;
            
            setIsLoading(true); setError("");
            try {
                await signIn.create({ identifier: getE164Number(phone), strategy: "phone_code" });
                animateTransition(() => { setShowOtp(true); setOtp(new Array(6).fill("")); startResendCountdown(); });
            } catch (err: any) {
                setError(err.errors?.[0]?.message || "فشل إرسال الرمز");
            } finally { setIsLoading(false); }
        } else {
            if (!isValidEmail) { setError("البريد الإلكتروني غير صحيح"); return; }
            
            if (isSignUpMode) {
                if (!isSignUpLoaded || !signUp) return;
                if (!isValidPassword) { setError("كلمة المرور يجب أن تكون 8 أحرف على الأقل"); return; }
                
                setIsLoading(true); setError("");
                try {
                    await signUp.create({ emailAddress: email, password });
                    await signUp.prepareEmailAddressVerification({ strategy: "email_code" });
                    animateTransition(() => { setShowOtp(true); setOtp(new Array(6).fill("")); startResendCountdown(); });
                } catch (err: any) {
                    setError(err.errors?.[0]?.message || "فشل إنشاء الحساب");
                } finally { setIsLoading(false); }
            } else {
                if (!isSignInLoaded || !signIn) return;
                
                if (password) {
                    setIsLoading(true); setError("");
                    try {
                        const result = await signIn.create({ identifier: email, password });
                        if (result.status === "complete") completeAuth();
                    } catch (err: any) {
                        setError(err.errors?.[0]?.message || "فشل تسجيل الدخول");
                    } finally { setIsLoading(false); }
                } else {
                    setIsLoading(true); setError("");
                    try {
                        await signIn.create({ identifier: email, strategy: "email_code" });
                        animateTransition(() => { setShowOtp(true); setOtp(new Array(6).fill("")); startResendCountdown(); });
                    } catch (err: any) {
                        setError(err.errors?.[0]?.message || "فشل إرسال الرمز");
                    } finally { setIsLoading(false); }
                }
            }
        }
    };

    const handleResendOTP = async () => {
        if (resendCountdown > 0) return;
        
        setIsLoading(true); setError("");
        try {
            if (authMethod === "phone") {
                if (!isSignInLoaded || !signIn) return;
                await signIn.create({ identifier: getE164Number(phone), strategy: "phone_code" });
            } else {
                if (isSignUpMode) {
                    if (!isSignUpLoaded || !signUp) return;
                    await signUp.prepareEmailAddressVerification({ strategy: "email_code" });
                } else {
                    if (!isSignInLoaded || !signIn) return;
                    await signIn.create({ identifier: email, strategy: "email_code" });
                }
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
            if (isPartnerMode) useAuthFlowStore.getState().setUpgradingToMerchant(true);

            if (isSignUpMode && authMethod === "email") {
                if (!isSignUpLoaded || !signUp) return;
                const result = await signUp.attemptEmailAddressVerification({ code: otpString });
                if (result.status === "complete") completeAuth();
            } else {
                if (!isSignInLoaded || !signIn) return;
                const result = await signIn.attemptFirstFactor({ 
                    strategy: authMethod === "phone" ? "phone_code" : "email_code", 
                    code: otpString 
                });
                if (result.status === "complete") completeAuth();
            }
        } catch (err: any) {
            setError(err.errors?.[0]?.message || "الرمز غير صحيح");
            setOtp(new Array(6).fill(""));
            otpInputRefs.current[0]?.focus();
        } finally { 
            setIsLoading(false); 
            useAuthFlowStore.getState().setUpgradingToMerchant(false);
        }
    };

    const completeAuth = async () => {
        if (isPartnerMode) {
            try { await becomeMerchant(); } 
            catch (e) { console.error("Failed to set merchant role", e); }
        }
        useAuthFlowStore.getState().setUpgradingToMerchant(false);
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
        animateTransition(() => { setShowOtp(false); setOtp(new Array(6).fill("")); setError(""); });
    };

    const switchAuthMethod = (method: AuthMethod) => {
        animateTransition(() => { 
            setAuthMethod(method); 
            setShowOtp(false);
            setError(""); 
            setPhone(""); 
            setEmail(""); 
            setPassword("");
        });
    };

    const toggleSignUpMode = () => {
        animateTransition(() => { 
            setIsSignUpMode(!isSignUpMode); 
            setShowOtp(false);
            setError("");
            setPassword("");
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
                                {isSignUpMode ? "إنشاء حساب" : "تسجيل الدخول"}
                            </Text>
                        </View>

                        <View className="flex-row gap-2">
                            <Pressable onPress={() => switchAuthMethod("phone")} className={`flex-1 py-3 rounded-xl ${authMethod === "phone" ? "bg-black dark:bg-white" : "bg-gray-100 dark:bg-zinc-800"}`}>
                                <Text className={`text-center font-semibold ${authMethod === "phone" ? "text-white dark:text-black" : "text-gray-600 dark:text-gray-400"}`}>جوال</Text>
                            </Pressable>
                            <Pressable onPress={() => switchAuthMethod("email")} className={`flex-1 py-3 rounded-xl ${authMethod === "email" ? "bg-black dark:bg-white" : "bg-gray-100 dark:bg-zinc-800"}`}>
                                <Text className={`text-center font-semibold ${authMethod === "email" ? "text-white dark:text-black" : "text-gray-600 dark:text-gray-400"}`}>بريد إلكتروني</Text>
                            </Pressable>
                        </View>

                        {authMethod === "phone" ? (
                            <View className="gap-3">
                                <Text className="text-sm font-medium text-zinc-500 text-right">رقم الجوال</Text>
                                <TextInput value={phone} onChangeText={(text) => { setPhone(formatPhone(text)); setError(""); }} placeholder="05xxxxxxxx" keyboardType="phone-pad" style={{ textAlign: 'right' }} maxLength={10} className="bg-gray-50 dark:bg-zinc-900 px-5 py-4 rounded-2xl text-black dark:text-white text-lg font-medium border-2 border-transparent focus:border-black dark:focus:border-white" />
                            </View>
                        ) : (
                            <>
                                <View className="gap-3">
                                    <Text className="text-sm font-medium text-zinc-500 text-right">البريد الإلكتروني</Text>
                                    <TextInput value={email} onChangeText={(text) => { setEmail(text); setError(""); }} placeholder="email@example.com" keyboardType="email-address" autoCapitalize="none" style={{ textAlign: 'right' }} className="bg-gray-50 dark:bg-zinc-900 px-5 py-4 rounded-2xl text-black dark:text-white text-lg font-medium border-2 border-transparent focus:border-black dark:focus:border-white" />
                                </View>
                                {(isSignUpMode || password) && (
                                    <View className="gap-3">
                                        <Text className="text-sm font-medium text-zinc-500 text-right">{isSignUpMode ? "كلمة المرور" : "كلمة المرور (اختياري)"}</Text>
                                        <TextInput value={password} onChangeText={(text) => { setPassword(text); setError(""); }} placeholder="••••••••" secureTextEntry style={{ textAlign: 'right' }} className="bg-gray-50 dark:bg-zinc-900 px-5 py-4 rounded-2xl text-black dark:text-white text-lg font-medium border-2 border-transparent focus:border-black dark:focus:border-white" />
                                        {!isSignUpMode && <Text className="text-xs text-zinc-400 text-right">اتركه فارغاً لتسجيل الدخول برمز التحقق</Text>}
                                    </View>
                                )}
                            </>
                        )}

                        {error ? <Text className="text-sm text-red-500 font-medium text-right">{error}</Text> : null}

                        <Pressable onPress={handleContinue} disabled={isLoading} className="bg-black dark:bg-white p-5 rounded-2xl flex-row items-center justify-center gap-3" style={{ opacity: isLoading ? 0.5 : 1 }}>
                            {isLoading ? <ActivityIndicator color="#fff" /> : (
                                <>
                                    <Text className="text-base font-semibold text-white dark:text-black">{isSignUpMode ? "إنشاء حساب" : "متابعة"}</Text>
                                    <Icon name="ArrowLeft" size={20} color="#fff" weight="bold" />
                                </>
                            )}
                        </Pressable>

                        <Pressable onPress={toggleSignUpMode} className="items-center py-2">
                            <Text className="text-sm text-zinc-500 dark:text-zinc-400">
                                {isSignUpMode ? "لديك حساب بالفعل؟" : "ليس لديك حساب؟"} 
                                <Text className="text-black dark:text-white font-semibold underline">{isSignUpMode ? " تسجيل الدخول" : " إنشاء حساب"}</Text>
                            </Text>
                        </Pressable>

                        <Pressable onPress={() => setIsPartnerMode(!isPartnerMode)} className="items-center py-2">
                            <Text className="text-sm text-zinc-500 dark:text-zinc-400">
                                {isPartnerMode ? "أنا عميل؟" : "صاحب مطعم أو مقهى؟"} 
                                <Text className="text-black dark:text-white font-semibold underline">{isPartnerMode ? " سجل كزائر" : " انضم كشريك"}</Text>
                            </Text>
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
                                    {authMethod === "phone" ? phone : email}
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
