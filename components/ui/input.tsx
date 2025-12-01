import clsx from 'clsx';
import React, { forwardRef } from 'react';
import { Text, TextInput, TextStyle, View, ViewStyle } from 'react-native';
import { useUniwind } from 'uniwind';

interface InputProps {
    label?: string;
    error?: string;
    helperText?: string;
    leftElement?: React.ReactNode;
    rightElement?: React.ReactNode;
    style?: TextStyle;
    containerStyle?: ViewStyle;
    className?: string;
    placeholder?: string;
    value?: string;
    onChangeText?: (text: string) => void;
    secureTextEntry?: boolean;
    keyboardType?: 'default' | 'email-address' | 'numeric' | 'phone-pad';
    autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
    isDisabled?: boolean;
    isReadOnly?: boolean;
}

const Input = forwardRef<TextInput, InputProps>(({
    label,
    error,
    helperText,
    leftElement,
    rightElement,
    style,
    containerStyle,
    placeholder,
    value,
    onChangeText,
    className,
    isDisabled,
    isReadOnly,
    ...props
}, ref) => {
    const { theme } = useUniwind();
    return (
        <View className='gap-y-2'>
            {label && <Text className="text-sm font-medium text-zinc-500">{label}</Text>}
            <TextInput
                ref={ref}
                placeholder={placeholder}
                value={value}
                onChangeText={onChangeText}
                style={style}
                editable={!isDisabled && !isReadOnly}
                {...props}
                placeholderTextColor="#9ca3af"
                className={clsx(className, "bg-gray-50 dark:bg-zinc-900 px-5 py-4 rounded-2xl text-black dark:text-white text-lg font-medium border-2 border-transparent focus:border-black dark:focus:border-white")}
            />
            {helperText && <Text className="text-xs text-zinc-500">{helperText}</Text>}
            {error && <Text className="text-xs text-red-500">{error}</Text>}
        </View>
    );
});

Input.displayName = 'Input';

export default Input;
