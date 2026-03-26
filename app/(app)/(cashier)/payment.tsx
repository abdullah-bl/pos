import { Stack, useRouter } from 'expo-router';
import { View, Text, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { useQuery, useMutation } from 'convex/react';
import { api } from '@/convex/_generated/api';
import { useState, useEffect } from 'react';
import { Id } from '@/convex/_generated/dataModel';
import { CreditCard, Banknote, Smartphone, CheckCircle, XCircle, ArrowLeft } from 'lucide-react-native';
import { useCartStore } from '@/stores/cart-store';

export default function CashierPaymentScreen() {
    const router = useRouter();
    
    const user = useQuery(api.user.current);
    const organizations = useQuery(api.organizations.list, user ? {} : 'skip');
    const org = organizations?.[0];
    
    const { items, getTotal, clear, branchId } = useCartStore();
    
    const [selectedMethod, setSelectedMethod] = useState<'cash' | 'nfc' | null>(null);
    const [status, setStatus] = useState<'selecting' | 'processing' | 'success' | 'error'>('selecting');
    const [paymentId, setPaymentId] = useState<string | null>(null);
    
    const subtotal = getTotal();
    const tax = org?.taxEnabled ? Math.round(subtotal * (org.taxRate / 100)) : 0;
    const total = subtotal + tax;
    
    const createOrder = useMutation(api.orders.create);
    const createPayment = useMutation(api.payments.create);
    const createPendingPayment = useMutation(api.payments.createPending);
    const confirmNFCPayment = useMutation(api.payments.confirmNFC);
    
    // Simulate NFC payment polling (in production, use Apple Pay / Google Pay SDK)
    useEffect(() => {
        if (status === 'processing' && selectedMethod === 'nfc' && paymentId) {
            const timeout = setTimeout(() => {
                // Simulate successful NFC tap
                confirmNFCPayment({
                    paymentId: paymentId as Id<"payments">,
                    transactionId: `nfc_${Date.now()}`,
                })
                .then(() => {
                    setStatus('success');
                    clear();
                })
                .catch(() => {
                    setStatus('error');
                });
            }, 3000);
            
            return () => clearTimeout(timeout);
        }
    }, [status, selectedMethod, paymentId]);
    
    const handleCash = async () => {
        setSelectedMethod('cash');
        setStatus('processing');
        
        try {
            // Create order
            const order = await createOrder({
                branchId: branchId as Id<"branches">,
                staffId: 'temp_staff' as any, // TODO: Get from session
                type: 'walk_in',
                items: items.map((item: any) => ({
                    productId: item.productId as Id<"products">,
                    quantity: item.quantity,
                    price: item.price,
                })),
            });
            
            // Create cash payment
            await createPayment({
                orderId: order.orderId,
                branchId: branchId as Id<"branches">,
                amount: total,
                method: 'cash',
            });
            
            setStatus('success');
            clear();
        } catch (error: any) {
            setStatus('error');
            Alert.alert('Error', error.message);
        }
    };
    
    const handleNFC = async () => {
        setSelectedMethod('nfc');
        setStatus('processing');
        
        try {
            // Create order
            const order = await createOrder({
                branchId: branchId as Id<"branches">,
                staffId: 'temp_staff' as any,
                type: 'walk_in',
                items: items.map((item: any) => ({
                    productId: item.productId as Id<"products">,
                    quantity: item.quantity,
                    price: item.price,
                })),
            });
            
            // Create pending NFC payment
            const pid = await createPendingPayment({
                orderId: order.orderId,
                branchId: branchId as Id<"branches">,
                amount: total,
            });
            
            setPaymentId(pid);
            
            // Wait for NFC tap (polling simulated above)
            // In production: Use Apple Pay / Google Pay SDK
        } catch (error: any) {
            setStatus('error');
            Alert.alert('Error', error.message);
        }
    };
    
    const handleCancel = () => {
        setStatus('selecting');
        setSelectedMethod(null);
        setPaymentId(null);
    };
    
    if (items.length === 0) {
        return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                <Text>No items in cart</Text>
                <TouchableOpacity
                    style={{ marginTop: 16, backgroundColor: '#3B82F6', paddingHorizontal: 24, paddingVertical: 12, borderRadius: 8 }}
                    onPress={() => router.back()}
                >
                    <Text style={{ color: 'white', fontWeight: '600' }}>Go Back</Text>
                </TouchableOpacity>
            </View>
        );
    }
    
    if (status === 'success') {
        return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 32, backgroundColor: '#F0FDF4' }}>
                <CheckCircle size={80} color="#10B981" />
                <Text style={{ fontSize: 24, fontWeight: '700', marginTop: 24, color: '#065F46' }}>
                    Payment Successful!
                </Text>
                <Text style={{ color: '#6B7280', marginTop: 8, fontSize: 16 }}>
                    {org?.currency} {(total / 100).toFixed(2)} paid via {selectedMethod === 'cash' ? 'Cash' : 'Tap'}
                </Text>
                
                <View style={{ marginTop: 32, gap: 12, width: '100%' }}>
                    <TouchableOpacity
                        style={{
                            backgroundColor: '#10B981',
                            padding: 16,
                            borderRadius: 12,
                            alignItems: 'center',
                        }}
                        onPress={() => router.replace('/(cashier)' as any)}
                    >
                        <Text style={{ color: 'white', fontWeight: '600', fontSize: 16 }}>New Order</Text>
                    </TouchableOpacity>
                </View>
            </View>
        );
    }
    
    return (
        <>
            <Stack.Screen
                options={{
                    title: 'Payment',
                    headerLeft: () => status === 'selecting' ? (
                        <TouchableOpacity onPress={() => router.back()}>
                            <ArrowLeft size={24} color="#374151" />
                        </TouchableOpacity>
                    ) : undefined,
                }}
            />
            
            {status === 'selecting' && (
                <View style={{ flex: 1, backgroundColor: '#F9FAFB', padding: 24 }}>
                    {/* Total */}
                    <View style={{
                        backgroundColor: 'white',
                        borderRadius: 16,
                        padding: 24,
                        marginBottom: 24,
                        alignItems: 'center',
                    }}>
                        <Text style={{ color: '#6B7280', fontSize: 14 }}>Total Amount</Text>
                        <Text style={{ fontSize: 48, fontWeight: '700', marginTop: 8 }}>
                            {org?.currency} {(total / 100).toFixed(2)}
                        </Text>
                        {org?.taxEnabled && (
                            <Text style={{ color: '#9CA3AF', fontSize: 12, marginTop: 4 }}>
                                Includes {org.taxRate}% tax
                            </Text>
                        )}
                    </View>
                    
                    <Text style={{ fontSize: 18, fontWeight: '600', marginBottom: 16 }}>
                        Select Payment Method
                    </Text>
                    
                    {/* Cash */}
                    <TouchableOpacity
                        style={{
                            backgroundColor: 'white',
                            borderRadius: 16,
                            padding: 20,
                            marginBottom: 12,
                            flexDirection: 'row',
                            alignItems: 'center',
                            gap: 16,
                        }}
                        onPress={handleCash}
                    >
                        <View style={{
                            width: 56,
                            height: 56,
                            borderRadius: 28,
                            backgroundColor: '#D1FAE5',
                            alignItems: 'center',
                            justifyContent: 'center',
                        }}>
                            <Banknote size={28} color="#10B981" />
                        </View>
                        <View style={{ flex: 1 }}>
                            <Text style={{ fontWeight: '600', fontSize: 18 }}>Cash</Text>
                            <Text style={{ color: '#6B7280', marginTop: 4 }}>Collect cash from customer</Text>
                        </View>
                    </TouchableOpacity>
                    
                    {/* NFC / Tap */}
                    <TouchableOpacity
                        style={{
                            backgroundColor: '#3B82F6',
                            borderRadius: 16,
                            padding: 20,
                            flexDirection: 'row',
                            alignItems: 'center',
                            gap: 16,
                        }}
                        onPress={handleNFC}
                    >
                        <View style={{
                            width: 56,
                            height: 56,
                            borderRadius: 28,
                            backgroundColor: 'white',
                            alignItems: 'center',
                            justifyContent: 'center',
                        }}>
                            <Smartphone size={28} color="#3B82F6" />
                        </View>
                        <View style={{ flex: 1 }}>
                            <Text style={{ fontWeight: '600', fontSize: 18, color: 'white' }}>Tap to Pay</Text>
                            <Text style={{ color: 'white', opacity: 0.8, marginTop: 4 }}>
                                Apple Pay, Google Pay, or contactless card
                            </Text>
                        </View>
                    </TouchableOpacity>
                </View>
            )}
            
            {status === 'processing' && selectedMethod === 'nfc' && (
                <View style={{ flex: 1, backgroundColor: '#1E3A8A', justifyContent: 'center', alignItems: 'center', padding: 32 }}>
                    <View style={{
                        width: 160,
                        height: 160,
                        borderRadius: 80,
                        backgroundColor: 'rgba(255,255,255,0.1)',
                        alignItems: 'center',
                        justifyContent: 'center',
                        marginBottom: 32,
                    }}>
                        <View style={{
                            width: 120,
                            height: 120,
                            borderRadius: 60,
                            backgroundColor: 'rgba(255,255,255,0.2)',
                            alignItems: 'center',
                            justifyContent: 'center',
                        }}>
                            <Smartphone size={48} color="white" />
                        </View>
                    </View>
                    
                    <Text style={{ color: 'white', fontSize: 24, fontWeight: '700', textAlign: 'center' }}>
                        Ready to Tap
                    </Text>
                    <Text style={{ color: 'white', opacity: 0.8, marginTop: 8, textAlign: 'center' }}>
                        Ask customer to tap their phone or card
                    </Text>
                    
                    <Text style={{ color: 'white', fontSize: 36, fontWeight: '700', marginTop: 32 }}>
                        {org?.currency} {(total / 100).toFixed(2)}
                    </Text>
                    
                    <ActivityIndicator color="white" size="large" style={{ marginTop: 32 }} />
                    
                    <TouchableOpacity
                        style={{
                            marginTop: 32,
                            padding: 16,
                            backgroundColor: 'rgba(255,255,255,0.2)',
                            borderRadius: 12,
                            paddingHorizontal: 32,
                        }}
                        onPress={handleCancel}
                    >
                        <Text style={{ color: 'white', fontWeight: '600' }}>Cancel</Text>
                    </TouchableOpacity>
                </View>
            )}
            
            {status === 'processing' && selectedMethod === 'cash' && (
                <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 32 }}>
                    <ActivityIndicator size="large" color="#3B82F6" />
                    <Text style={{ marginTop: 16, color: '#6B7280' }}>Processing...</Text>
                </View>
            )}
        </>
    );
}
