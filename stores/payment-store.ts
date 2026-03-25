import { create } from 'zustand';
import { CartItem } from './types';

interface CartItem {
    id: string;
    productId: string;
    name: string;
    price: number;
    quantity: number;
    modifiers?: Modifier[];
    specialInstructions?: string;
}

