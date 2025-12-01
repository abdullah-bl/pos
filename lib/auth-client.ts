import { expoClient } from "@better-auth/expo/client";
import { anonymousClient, emailOTPClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";


export const authClient = createAuthClient({
    baseURL: process.env.EXPO_PUBLIC_BETTER_AUTH_URL!,
    plugins: [
        expoClient({
            storage: Platform.OS === 'web' ? {
                setItem: (key: string, value: string) => {
                    window.localStorage.setItem(key, value);
                },
                getItem: (key: string) => {
                    return window.localStorage.getItem(key);
                },
            } : SecureStore
        }),
        emailOTPClient(),
        anonymousClient()
    ]
});
