import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";
import { create } from "zustand";
import { createJSONStorage, persist, StateStorage } from "zustand/middleware";

const storage: StateStorage = Platform.OS === 'web' ? {
    setItem: (key: string, value: string) => {
        localStorage.setItem(key, value);
    },
    getItem: (key: string) => {
        return localStorage.getItem(key);
    },
    removeItem: (key: string) => {
        localStorage.removeItem(key);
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
            name: "queue-onboarding-store",
            storage: createJSONStorage(() => storage),
        }
    )
);