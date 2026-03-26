import { create } from 'zustand';

interface Modifier {
    id: string;
    name: string;
    price: number;
}

interface CartItem {
    id: string;
    productId: string;
    name: string;
    price: number;
    quantity: number;
    modifiers?: Modifier[];
    specialInstructions?: string;
}
