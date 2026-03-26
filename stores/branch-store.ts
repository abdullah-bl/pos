import { create } from 'zustand';

interface BranchStore {
    id: string | null;
    name: string | null;
    setBranch: (id: string | null, name: string | null) => void;
}

export const useBranchStore = create<BranchStore>((set) => ({
    id: null,
    name: null,
    setBranch: (id, name) => set({ id, name }),
}));
