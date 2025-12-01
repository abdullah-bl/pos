import clsx from 'clsx';
import React, { useEffect, useRef, useState } from 'react';
import { Text, TextInput, View } from 'react-native';

interface OTPInputProps {
    length?: number;
    onComplete?: (otp: string) => void;
    onChangeText?: (otp: string) => void;
    value?: string;
    error?: string;
    disabled?: boolean;
    autoFocus?: boolean;
    placeholder?: string;
}

export default function OTPInput({
    length = 6,
    onComplete,
    onChangeText,
    value = '',
    error,
    disabled = false,
    autoFocus = true,
    placeholder = 'Enter verification code'
}: OTPInputProps) {
    const [otp, setOtp] = useState<string[]>(new Array(length).fill(''));
    const [activeIndex, setActiveIndex] = useState<number>(-1);
    const inputRefs = useRef<(TextInput | null)[]>([]);

    // Initialize OTP from external value
    useEffect(() => {
        if (value && value.length <= length) {
            const newOtp = value.split('').concat(new Array(length - value.length).fill(''));
            setOtp(newOtp);
        }
    }, [value, length]);

    // Auto focus first input
    useEffect(() => {
        if (autoFocus && inputRefs.current[0] && !disabled) {
            inputRefs.current[0].focus();
            setActiveIndex(0);
        }
    }, [autoFocus, disabled]);

    const handleChange = (text: string, index: number) => {
        // Only allow numbers
        const sanitizedText = text.replace(/[^0-9]/g, '');

        if (sanitizedText.length > 1) {
            // Handle paste operation
            const pastedCode = sanitizedText.slice(0, length);
            const newOtp = pastedCode.split('').concat(new Array(length - pastedCode.length).fill(''));
            setOtp(newOtp);

            const otpString = newOtp.join('');
            onChangeText?.(otpString);

            if (pastedCode.length === length) {
                onComplete?.(otpString);
                inputRefs.current[length - 1]?.blur();
                setActiveIndex(-1);
            } else {
                const nextIndex = Math.min(pastedCode.length, length - 1);
                inputRefs.current[nextIndex]?.focus();
                setActiveIndex(nextIndex);
            }
            return;
        }

        // Handle single character input
        const newOtp = [...otp];
        newOtp[index] = sanitizedText;
        setOtp(newOtp);

        const otpString = newOtp.join('');
        onChangeText?.(otpString);

        // Auto focus next input or complete
        if (sanitizedText && index < length - 1) {
            inputRefs.current[index + 1]?.focus();
            setActiveIndex(index + 1);
        } else if (sanitizedText && index === length - 1) {
            inputRefs.current[index]?.blur();
            setActiveIndex(-1);
            if (otpString.length === length) {
                onComplete?.(otpString);
            }
        }
    };

    const handleKeyPress = (key: string, index: number) => {
        if (key === 'Backspace' && !otp[index] && index > 0) {
            // Focus previous input on backspace if current is empty
            inputRefs.current[index - 1]?.focus();
            setActiveIndex(index - 1);
        }
    };

    const handleFocus = (index: number) => {
        setActiveIndex(index);
    };

    const handleBlur = () => {
        setActiveIndex(-1);
    };

    const clearOTP = () => {
        setOtp(new Array(length).fill(''));
        onChangeText?.('');
        inputRefs.current[0]?.focus();
        setActiveIndex(0);
    };

    return (
        <View className="gap-y-4">
            <View className="flex-row justify-center gap-3 px-2">
                {otp.map((digit, index) => (
                    <TextInput
                        key={index}
                        ref={(ref) => {
                            inputRefs.current[index] = ref;
                        }}
                        className={clsx(
                            "w-14 h-16 text-center text-2xl font-bold rounded-lg border-2",
                            activeIndex === index
                                ? "border-black bg-white text-black shadow-lg"
                                : digit
                                    ? "border-zinc-300 bg-white text-black"
                                    : "border-zinc-200 bg-zinc-50 text-black",
                            error && "border-red-500 bg-red-50",
                            disabled && "opacity-50"
                        )}
                        value={digit}
                        onChangeText={(text) => handleChange(text, index)}
                        onKeyPress={({ nativeEvent }) => handleKeyPress(nativeEvent.key, index)}
                        onFocus={() => handleFocus(index)}
                        onBlur={handleBlur}
                        keyboardType="number-pad"
                        maxLength={length} // Allow paste
                        selectTextOnFocus
                        editable={!disabled}
                        autoComplete="sms-otp"
                        textContentType="oneTimeCode"
                        placeholderTextColor="#9CA3AF"
                    />
                ))}
            </View>

            {error && (
                <Text className="text-sm text-red-500 text-center px-4">
                    {error}
                </Text>
            )}
        </View>
    );
}