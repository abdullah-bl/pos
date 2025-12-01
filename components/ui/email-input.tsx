import Input from '@/components/ui/input';
import React, { useState } from 'react';
import { Text, View } from 'react-native';

interface EmailInputProps {
    value: string;
    onChangeText: (text: string) => void;
    error?: string;
    disabled?: boolean;
    placeholder?: string;
}

export default function EmailInput({
    value,
    onChangeText,
    error,
    disabled = false,
    placeholder = 'Enter your email'
}: EmailInputProps) {
    const [isFocused, setIsFocused] = useState(false);

    const formatEmail = (text: string) => {
        text = text.replace(/[^a-zA-Z0-9@._-]/g, '');
        return text.trim();
    };

    const handleChangeText = (text: string) => {
        const formatted = formatEmail(text.trim());
        onChangeText(formatted);
    };

    const isValidEmail = value.includes('@') && value.includes('.');

    return (
        <Input
            label="Email"
            value={value}
            onChangeText={handleChangeText}
            placeholder={placeholder}
            error={error}
            isDisabled={disabled}
            keyboardType="email-address"
            autoCapitalize="none"
            rightElement={isValidEmail ? (
                <View className="w-6 h-6 bg-green-500 rounded-lg items-center justify-center">
                    <Text className="text-white text-xs font-bold">✓</Text>
                </View>
            ) : null}
            helperText={!error && value && !isValidEmail ? "Enter a valid email" : undefined}
        />
    );
}
