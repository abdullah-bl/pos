import { Stack } from 'expo-router/stack';
import { ScrollView, Text, View, TouchableOpacity, FlatList, ActivityIndicator, Alert } from 'react-native';
import { useQuery, useMutation } from 'convex/react';
import { api } from '@/convex/_generated/api';
import { useState } from 'react';
import { useRouter } from 'expo-router';
import { ArrowLeft, Plus, Minus, Trash2 } from 'lucide-react-native';
import { useCartStore } from '@/stores/cart-store';

export default function CartScreen() {
    const router = useRouter();
    
    const user = useQuery(api.user.current);
    const organizations = useQuery(api.organizations.list, user ? {} : 'skip');
    const org = organizations?.[0];
    
    const { items, removeItem, updateQuantity, clear, getTotal, branchId } = useCartStore();
    
    const subtotal = getTotal();
    const tax = org?.taxEnabled ? Math.round(subtotal * (org.taxRate / 100)) : 0;
    const total = subtotal + tax;
    
    const [loading, setLoading] = useState(false);
    
    const handleCheckout = () => {
        if (items.length === 0) return;
        
        // Navigate to payment screen
        router.push('/(cashier)/payment' as any);
    };

    return (
        <>
            <Stack.Screen
                options={{
                title: 'Cart',
                headerLeft: () => (
                    <TouchableOpacity onPress={() => router.back()}>
                        <ArrowLeft size={24} color="#374151" />
                    </TouchableOpacity>
                ),
            }}
        />
            
            {items.length === 0 ? (
                <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                    <Text style={{ color: '#6B7280', fontSize: 16 }}>Your cart is empty</Text>
                    <TouchableOpacity
                        style={{
                            backgroundColor: '#3B82F6',
                            paddingHorizontal: 24,
                            paddingVertical: 12,
                            borderRadius: 8,
                            marginTop: 16,
                        }}
                        onPress={() => router.back()}
                    >
                        <Text style={{ color: 'white', fontWeight: '600' }}>
                            Add Items
                        </Text>
                    </TouchableOpacity>
                </View>
            ) : (
                <>
                    <FlatList
                        data={items}
                        keyExtractor={(item) => item.productId}
                        contentContainerStyle={{ padding: 16 }}
                        renderItem={({ item }) => (
                            <View style={{
                                backgroundColor: 'white',
                                borderRadius: 12,
                                padding: 16,
                                marginBottom: 12,
                            }}>
                                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                                    <View style={{ flex: 1 }}>
                                        <Text style={{ fontWeight: '600', fontSize: 16 }}>
                                            {item.name}
                                        </Text>
                                        <Text style={{ color: '#6B7280', marginTop: 4 }}>
                                            {org?.currency} {(item.price / 100).toFixed(2)} each
                                        </Text>
                                    </View>
                                    
                                    <TouchableOpacity
                                        onPress={() => removeItem(item.productId)}
                                        style={{ padding: 8 }}
                                    >
                                        <Trash2 size={20} color="#EF4444" />
                                    </TouchableOpacity>
                                </View>
                                
                                <View style={{
                                    flexDirection: 'row',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    marginTop: 12,
                                }}>
                                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                                        <TouchableOpacity
                                            style={{
                                                width: 32,
                                                height: 32,
                                                borderRadius: 16,
                                                backgroundColor: '#F3F4F6',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                            }}
                                            onPress={() => updateQuantity(item.productId, item.quantity - 1)}
                                        >
                                            <Minus size={16} color="#374151" />
                                        </TouchableOpacity>
                                        
                                        <Text style={{ fontSize: 16, fontWeight: '600', width: 32, textAlign: 'center' }}>
                                            {item.quantity}
                                        </Text>
                                        
                                        <TouchableOpacity
                                            style={{
                                                width: 32,
                                                height: 32,
                                                borderRadius: 16,
                                                backgroundColor: '#3B82F6',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                            }}
                                            onPress={() => updateQuantity(item.productId, item.quantity + 1)}
                                        >
                                            <Plus size={16} color="white" />
                                        </TouchableOpacity>
                                    </View>
                                    
                                    <Text style={{ fontSize: 18, fontWeight: '700' }}>
                                        {org?.currency} {((item.price * item.quantity) / 100).toFixed(2)}
                                    </Text>
                                </View>
                            </View>
                        )}
                    />
                    
                    {/* Summary */}
                    <View style={{
                        backgroundColor: 'white',
                        padding: 16,
                        borderTopWidth: 1,
                        borderTopColor: '#E5E7EB',
                    }}>
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
                            <Text style={{ color: '#6B7280' }}>Subtotal</Text>
                            <Text style={{ fontWeight: '600' }}>
                                {org?.currency} {(subtotal / 100).toFixed(2)}
                            </Text>
                        </View>
                        
                        {org?.taxEnabled && (
                            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
                                <Text style={{ color: '#6B7280' }}>
                                    Tax ({org.taxRate}%)
                                </Text>
                                <Text style={{ fontWeight: '600' }}>
                                    {org.currency} {(tax / 100).toFixed(2)}
                                </Text>
                            </View>
                        )}
                        
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 }}>
                            <Text style={{ fontSize: 18, fontWeight: '700' }}>Total</Text>
                            <Text style={{ fontSize: 18, fontWeight: '700' }}>
                                {org?.currency} {(total / 100).toFixed(2)}
                            </Text>
                        </View>
                        
                        <TouchableOpacity
                            style={{
                                backgroundColor: '#10B981',
                                padding: 16,
                                borderRadius: 12,
                                alignItems: 'center',
                            }}
                            onPress={handleCheckout}
                        >
                            <Text style={{ color: 'white', fontWeight: '600', fontSize: 16 }}>
                                Proceed to Payment • {org?.currency} {(total / 100).toFixed(2)}
                            </Text>
                        </TouchableOpacity>
                        
                        <TouchableOpacity
                            style={{
                                padding: 12,
                                alignItems: 'center',
                                marginTop: 8,
                            }}
                            onPress={() => clear()}
                        >
                            <Text style={{ color: '#EF4444', fontWeight: '600' }}>
                                Clear Cart
                            </Text>
                        </TouchableOpacity>
                    </View>
                </>
            )}
        </>
    );
}
