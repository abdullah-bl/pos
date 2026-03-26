import { create } from 'zustand';

interface CartItem {
    productId: string;
    name: string;
    price: number;
    quantity: number;
}

interface CartStore {
    items: CartItem[];
    branchId: string | null;
    organizationId: string | null;

    addItem: (item: CartItem) => void;
    removeItem: (productId: string) => void;
    updateQuantity: (productId: string, quantity: number) => void;
    clear: () => void;
    setBranch: (branchId: string, organizationId: string) => void;

    getTotal: () => number;
    getItemCount: () => number;
}

export const useCartStore = create<CartStore>((set, get) => ({
    items: [],
    branchId: null,
    organizationId: null,

    setBranch: (branchId, organizationId) => set({ branchId, organizationId }),

    addItem: (item) => set((state) => {
        const existing = state.items.find(i => i.productId === item.productId);
        
        if (existing) {
            return {
                items: state.items.map(i =>
                    i.productId === item.productId
                        ? { ...i, quantity: i.quantity + item.quantity }
                        : i
                ),
            };
        }
        
        return { items: [...state.items, item] };
    }),
    
    removeItem: (productId) => set((state) => ({
        items: state.items.filter(i => i.productId !== productId),
    })),
    
    updateQuantity: (productId, quantity) => set((state) => {
        if (quantity <= 0) {
            return { items: state.items.filter(i => i.productId !== productId) };
        }
        
        return {
            items: state.items.map(i =>
                i.productId === productId ? { ...i, quantity } : i
            ),
        };
    }),
    
    clear: () => set({ items: [] }),
    
    getTotal: () => {
        const { items } = get();
        return items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    },
    
    getItemCount: () => {
        const { items } = get();
        return items.reduce((sum, item) => sum + item.quantity, 0);
    },
}));
