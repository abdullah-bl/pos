import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

const storage = Platform.OS === 'web' ? {
    setItem: (key: string, value: string) => {
        window.localStorage.setItem(key, value);
    },
    getItem: (key: string) => {
        return window.localStorage.getItem(key);
    },
    removeItem: (key: string) => {
        window.localStorage.removeItem(key);
    },
} : {
    setItem: SecureStore.setItem,
    getItem: SecureStore.getItem,
    removeItem: SecureStore.deleteItemAsync,
};

type OnboardingStore = {
    isOnboardingCompleted: boolean;
    setIsOnboardingCompleted: (isOnboardingCompleted: boolean) => void;

    reset: () => void;
}

export const useOnboardingStore = create<OnboardingStore>()(
    persist(
        (set) => ({
            isOnboardingCompleted: false,
            setIsOnboardingCompleted: (isOnboardingCompleted) => set({ isOnboardingCompleted }),
            reset: () => set({ isOnboardingCompleted: false }),
        }),
        {
            name: "onboarding-store",
            storage: createJSONStorage(() => storage),
        }
    )
);