import { create } from 'zustand';

interface AuthFlowStore {
    isUpgradingToMerchant: boolean;
    setUpgradingToMerchant: (isUpgrading: boolean) => void;
}

export const useAuthFlowStore = create<AuthFlowStore>((set) => ({
    isUpgradingToMerchant: false,
    setUpgradingToMerchant: (isUpgrading) => set({ isUpgradingToMerchant: isUpgrading }),
}));
