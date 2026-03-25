import { create } from 'zustand';
import { CartItem, from './types';

interface BranchStore {
    id: string | null;
    name: string | null;
}

export const useBranchStore = create<BranchStore>(() => ({
    currentBranch: null as null,
    branches: [],
    setBranch: (branch: Branch | null) => {
});
