// Customer ordering store - manages cart and session
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface CartItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  modifiers?: Array<{
    name: string;
    option: string;
    price: number;
  }>;
  specialInstructions?: string;
  imageUrl?: string;
}

interface CustomerSession {
  sessionId: string | null;
  restaurantId: string | null;
  tableId: string | null;
  tableNumber: string | null;
  restaurantName: string;
  orderType: 'table' | 'walkin' | 'drivethrough' | null;
  guestName: string | null;
  guestPhone: string | null;
  guestCount: number | null;
}

interface OrderState {
  // Cart
  items: CartItem[];
  addItem: (item: CartItem) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  getCartTotal: () => number;
  getItemCount: () => number;
  
  // Session
  session: CustomerSession;
  setSession: (session: Partial<CustomerSession>) => void;
  clearSession: () => void;
  
  // UI State
  isCartOpen: boolean;
  setCartOpen: (open: boolean) => void;
}

export const useOrderStore = create<OrderState>()(
  persist(
    (set, get) => ({
      // Cart
      items: [],
      
      addItem: (item) => {
        set((state) => {
          const existingItem = state.items.find(
            (i) => i.productId === item.productId && 
                   JSON.stringify(i.modifiers) === JSON.stringify(item.modifiers)
          );
          
          if (existingItem) {
            return {
              items: state.items.map((i) =>
                i.productId === item.productId && 
                JSON.stringify(i.modifiers) === JSON.stringify(item.modifiers)
                  ? { ...i, quantity: i.quantity + item.quantity }
                  : i
              ),
            };
          }
          
          return { items: [...state.items, item] };
        });
      },
      
      removeItem: (productId) => {
        set((state) => ({
          items: state.items.filter((i) => i.productId !== productId),
        }));
      },
      
      updateQuantity: (productId, quantity) => {
        if (quantity <= 0) {
          get().removeItem(productId);
          return;
        }
        
        set((state) => ({
          items: state.items.map((i) =>
            i.productId === productId ? { ...i, quantity } : i
          ),
        }));
      },
      
      clearCart: () => set({ items: [] }),
      
      getCartTotal: () => {
        return get().items.reduce((total, item) => {
          const modifiersTotal = item.modifiers?.reduce((sum, m) => sum + m.price, 0) || 0;
          return total + (item.price + modifiersTotal) * item.quantity;
        }, 0);
      },
      
      getItemCount: () => {
        return get().items.reduce((count, item) => count + item.quantity, 0);
      },
      
      // Session
      session: {
        sessionId: null,
        restaurantId: null,
        tableId: null,
        tableNumber: null,
        restaurantName: '',
        orderType: null,
        guestName: null,
        guestPhone: null,
        guestCount: null,
      },
      
      setSession: (session) => {
        set((state) => ({
          session: { ...state.session, ...session },
        }));
      },
      
      clearSession: () => {
        set({
          session: {
            sessionId: null,
            restaurantId: null,
            tableId: null,
            tableNumber: null,
            restaurantName: '',
            orderType: null,
            guestName: null,
            guestPhone: null,
            guestCount: null,
          },
          items: [],
        });
      },
      
      // UI State
      isCartOpen: false,
      setCartOpen: (open) => set({ isCartOpen: open }),
    }),
    {
      name: 'customer-order-storage',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
