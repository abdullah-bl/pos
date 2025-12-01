import { trpc } from "@/lib/trpc";
import { router } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, Text, TextInput, View } from "react-native";

export default function CreateScreen() {
    const [name, setName] = useState('');
    const [pairingCode, setPairingCode] = useState('');
    const [error, setError] = useState('');

    const { mutate: createScreen, isPending: isLoadingCreateScreen } = trpc.screens.create.useMutation({});

    const handleCreateScreen = async () => {
        if (!name.trim() || !pairingCode.trim()) {
            setError('Please fill in all fields');
            return;
        }
        setError('');
        console.log('create screen', { name, pairingCode });
        // Add your API call here
        createScreen({ name, pairingCode }, {
            onSuccess: () => {
                router.canDismiss() ? router.dismissAll() : router.back();
            },
            onError: (error) => {
                setError(error.message);
            }
        });
    }

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={{ flex: 1 }}
        >
            <View className="flex-1 bg-white dark:bg-black">
                {/* Header */}
                <View className="px-6 pt-16 pb-8">
                    <Text className="text-black dark:text-white text-5xl font-black tracking-tight">
                        Add Screen
                    </Text>
                    <Text className="text-gray-400 dark:text-gray-500 text-lg mt-2">
                        Connect a new display
                    </Text>
                </View>

                {/* Form */}
                <View className="flex-1 px-6 gap-8">
                    {/* Screen Name Input */}
                    <View className="gap-3">
                        <Text className="text-black dark:text-white text-sm font-bold uppercase tracking-widest">
                            Screen Name
                        </Text>
                        <TextInput
                            placeholder="Living Room Display"
                            placeholderTextColor="#9ca3af"
                            value={name}
                            onChangeText={(text) => {
                                setName(text);
                                setError('');
                            }}
                            autoCapitalize="words"
                            className="bg-gray-50 dark:bg-zinc-900 px-5 py-4 rounded-2xl text-black dark:text-white text-lg font-medium border-2 border-transparent focus:border-black dark:focus:border-white"
                        />
                    </View>

                    {/* Pairing Code Input */}
                    <View className="gap-3">
                        <Text className="text-black dark:text-white text-sm font-bold uppercase tracking-widest">
                            Pairing Code
                        </Text>
                        <TextInput
                            placeholder="XXXX-XXXX"
                            placeholderTextColor="#9ca3af"
                            value={pairingCode}
                            onChangeText={(text) => {
                                setPairingCode(text.toUpperCase());
                                setError('');
                            }}
                            autoCapitalize="characters"
                            autoCorrect={false}
                            className="bg-gray-50 dark:bg-zinc-900 px-5 py-4 rounded-2xl text-black dark:text-white text-lg font-mono tracking-widest border-2 border-transparent focus:border-black dark:focus:border-white"
                        />
                        <Text className="text-gray-400 dark:text-gray-600 text-sm">
                            Find this on your display screen
                        </Text>
                    </View>

                    {/* Error Message */}
                    {error ? (
                        <Text className="text-red-500 text-sm font-medium">
                            {error}
                        </Text>
                    ) : null}
                </View>

                {/* Button */}
                <View className="px-6 pb-12 pt-4">
                    <Pressable
                        onPress={handleCreateScreen}
                        disabled={isLoadingCreateScreen}
                        className="bg-black dark:bg-white py-5 rounded-2xl active:opacity-80 disabled:opacity-50"
                    >
                        <Text className="text-white dark:text-black text-center text-lg font-bold tracking-wide">
                            {isLoadingCreateScreen ? 'Verifying...' : 'Verify & Create'}
                            {isLoadingCreateScreen ? <ActivityIndicator color="#fff" /> : null}
                        </Text>
                    </Pressable>
                </View>
            </View>
        </KeyboardAvoidingView>
    )
}
