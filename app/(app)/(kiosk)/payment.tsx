import { Stack, useRouter } from 'expo-router';
import { View, Text, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { useQuery, useMutation } from 'convex/react';
import { api } from '@/convex/_generated/api';
import { useState, useEffect } from 'react';
import { Id } from '@/convex/_generated/dataModel';
import { Smartphone, CheckCircle, XCircle } from 'lucide-react-native';
import { useCartStore } from '@/stores/cart-store';

export default function KioskPaymentScreen() {
    const router = useRouter();
    
    const user = useQuery(api.user.current);
    const organizations = useQuery(api.organizations.list, user ? {} : 'skip');
    const org = organizations?.[0];
    
    const { items, getTotal, clear, branchId } = useCartStore();
    
    const [status, setStatus] = useState<'ready' | 'tapped' | 'processing' | 'success' | 'error'>('ready');
    const [paymentId, setPaymentId] = useState<string | null>(null);
    
    const subtotal = getTotal();
    const tax = org?.taxEnabled ? Math.round(subtotal * (org.taxRate / 100)) : 0;
    const total = subtotal + tax;
    
    const createOrder = useMutation(api.orders.create);
    const createPendingPayment = useMutation(api.payments.createPending);
    const confirmNFCPayment = useMutation(api.payments.confirmNFC);
    
    const handleTap = async () => {
        setStatus('tapped');
        
        try {
            // Create order
            const order = await createOrder({
                branchId: branchId as Id<"branches">,
                staffId: 'kiosk' as any,
                type: 'walk_in',
                items: items.map((item: any) => ({
                    productId: item.productId as Id<"products">,
                    quantity: item.quantity,
                    price: item.price,
                })),
            });
            
            // Create pending payment
            const pid = await createPendingPayment({
                orderId: order.orderId,
                branchId: branchId as Id<"branches">,
                amount: total,
            });
            
            setPaymentId(pid);
            setStatus('processing');
            
            // Simulate NFC processing
            setTimeout(() => {
                confirmNFCPayment({
                    paymentId: pid as Id<"payments">,
                    transactionId: `nfc_${Date.now()}`,
                })
                .then(() => {
                    setStatus('success');
                    clear();
                })
                .catch(() => {
                    setStatus('error');
                });
            }, 2000);
            
        } catch (error: any) {
            setStatus('error');
            Alert.alert('Error', error.message);
        }
    };
    
    const handleRetry = () => {
        setStatus('ready');
        setPaymentId(null);
    };
    
    if (items.length === 0) {
        return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                <Text>No items in order</Text>
                <TouchableOpacity
                    style={{ marginTop: 16, backgroundColor: '#3B82F6', paddingHorizontal: 24, paddingVertical: 12, borderRadius: 8 }}
                    onPress={() => router.replace('/(kiosk)' as any)}
                >
                    <Text style={{ color: 'white', fontWeight: '600' }}>Start New Order</Text>
                </TouchableOpacity>
            </View>
        );
    }
    
    if (status === 'success') {
        return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 32, backgroundColor: '#F0FDF4' }}>
                <CheckCircle size={120} color="#10B981" />
                <Text style={{ fontSize: 32, fontWeight: '700', marginTop: 32, color: '#065F46', textAlign: 'center' }}>
                    Thank You!
                </Text>
                <Text style={{ color: '#6B7280', marginTop: 12, fontSize: 18, textAlign: 'center' }}>
                    Your order has been placed
                </Text>
                
                <View style={{
                    backgroundColor: 'white',
                    borderRadius: 16,
                    padding: 24,
                    marginTop: 32,
                    alignItems: 'center',
                    width: '100%',
                }}>
                    <Text style={{ color: '#6B7280' }}>Total Paid</Text>
                    <Text style={{ fontSize: 32, fontWeight: '700', marginTop: 8 }}>
                        {org?.currency} {(total / 100).toFixed(2)}
                    </Text>
                </View>
                
                <TouchableOpacity
                    style={{
                        backgroundColor: '#10B981',
                        padding: 20,
                        borderRadius: 16,
                        marginTop: 32,
                        width: '100%',
                        alignItems: 'center',
                    }}
                    onPress={() => router.replace('/(kiosk)' as any)}
                >
                    <Text style={{ color: 'white', fontWeight: '600', fontSize: 18 }}>Start New Order</Text>
                </TouchableOpacity>
            </View>
        );
    }
    
    if (status === 'error') {
        return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 32, backgroundColor: '#FEF2F2' }}>
                <XCircle size={80} color="#EF4444" />
                <Text style={{ fontSize: 24, fontWeight: '700', marginTop: 24, color: '#991B1B', textAlign: 'center' }}>
                    Payment Failed
                </Text>
                <Text style={{ color: '#6B7280', marginTop: 8, textAlign: 'center' }}>
                    Please try again or see staff for assistance
                </Text>
                
                <View style={{ marginTop: 32, gap: 12, width: '100%' }}>
                    <TouchableOpacity
                        style={{
                            backgroundColor: '#3B82F6',
                            padding: 16,
                            borderRadius: 12,
                            alignItems: 'center',
                        }}
                        onPress={handleRetry}
                    >
                        <Text style={{ color: 'white', fontWeight: '600', fontSize: 16 }}>Try Again</Text>
                    </TouchableOpacity>
                    
                    <TouchableOpacity
                        style={{
                            backgroundColor: 'white',
                            padding: 16,
                            borderRadius: 12,
                            alignItems: 'center',
                            borderWidth: 1,
                            borderColor: '#E5E7EB',
                        }}
                        onPress={() => router.replace('/(kiosk)' as any)}
                    >
                        <Text style={{ fontWeight: '600', fontSize: 16 }}>Cancel Order</Text>
                    </TouchableOpacity>
                </View>
            </View>
        );
    }
    
    return (
        <View style={{ flex: 1, backgroundColor: '#1E3A8A', justifyContent: 'center', alignItems: 'center', padding: 32 }}>
            {/* Total */}
            <View style={{
                backgroundColor: 'rgba(255,255,255,0.1)',
                borderRadius: 24,
                padding: 32,
                marginBottom: 48,
                alignItems: 'center',
            }}>
                <Text style={{ color: 'white', opacity: 0.8, fontSize: 16 }}>Total Amount</Text>
                <Text style={{ color: 'white', fontSize: 56, fontWeight: '700', marginTop: 8 }}>
                    {org?.currency} {(total / 100).toFixed(2)}
                </Text>
                {org?.taxEnabled && (
                    <Text style={{ color: 'white', opacity: 0.6, fontSize: 14, marginTop: 4 }}>
                        Includes {org.taxRate}% tax
                    </Text>
                )}
            </View>
            
            {/* Tap Button */}
            {status === 'ready' && (
                <TouchableOpacity
                    style={{
                        width: 200,
                        height: 200,
                        borderRadius: 100,
                        backgroundColor: 'white',
                        alignItems: 'center',
                        justifyContent: 'center',
                    }}
                    onPress={handleTap}
                >
                    <Smartphone size={64} color="#1E3A8A" />
                    <Text style={{ fontSize: 24, fontWeight: '700', marginTop: 16, color: '#1E3A8A' }}>
                        Tap to Pay
                    </Text>
                </TouchableOpacity>
            )}
            
            {status === 'tapped' && (
                <View style={{ alignItems: 'center' }}>
                    <View style={{
                        width: 200,
                        height: 200,
                        borderRadius: 100,
                        backgroundColor: '#10B981',
                        alignItems: 'center',
                        justifyContent: 'center',
                    }}>
                        <CheckCircle size={64} color="white" />
                    </View>
                    <Text style={{ color: 'white', fontSize: 24, fontWeight: '600', marginTop: 24 }}>
                        Device Detected
                    </Text>
                </View>
            )}
            
            {(status === 'processing' || status === 'tapped') && (
                <ActivityIndicator color="white" size="large" style={{ marginTop: 32 }} />
            )}
            
            {/* Instructions */}
            <Text style={{ color: 'white', opacity: 0.8, textAlign: 'center', marginTop: 48, fontSize: 16 }}>
                Use Apple Pay, Google Pay, or contactless card
            </Text>
            
            {/* Cancel */}
            <TouchableOpacity
                style={{
                    marginTop: 24,
                    padding: 12,
                }}
                onPress={() => router.replace('/(kiosk)' as any)}
            >
                <Text style={{ color: 'white', opacity: 0.6 }}>Cancel</Text>
            </TouchableOpacity>
        </View>
    );
}
