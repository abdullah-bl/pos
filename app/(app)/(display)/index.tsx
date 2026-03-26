import { Stack } from 'expo-router';
import { View, Text, ActivityIndicator } from 'react-native';
import { useQuery } from 'convex/react';
import { api } from '@/convex/_generated/api';
import { useState, useEffect } from 'react';
import { Id } from '@/convex/_generated/dataModel';
import { CheckCircle, Clock, XCircle } from 'lucide-react-native';

export default function DisplayScreen() {
    const [currentOrder, setCurrentOrder] = useState<string | null>(null);
    
    // In production, get order from device session
    const order = useQuery(
        api.orders.get,
        currentOrder ? { orderId: currentOrder as Id<"orders"> } : 'skip'
    );
    
    const organizations = useQuery(api.organizations.list, {});
    const org = organizations?.[0];
    
    // Mock: Poll for latest pending order
    const branches = useQuery(
        api.branches.list,
        org ? { organizationId: org._id } : 'skip'
    );
    const branch = branches?.[0];
    
    const activeOrders = useQuery(
        api.orders.active,
        branch ? { branchId: branch._id } : 'skip'
    );
    
    // Get latest pending/ready order for display
    const displayOrder = activeOrders?.[0];
    
    useEffect(() => {
        if (displayOrder) {
            setCurrentOrder(displayOrder._id);
        }
    }, [displayOrder]);
    
    // No orders
    if (!displayOrder) {
        return (
            <View style={{
                flex: 1,
                backgroundColor: '#111827',
                justifyContent: 'center',
                alignItems: 'center',
            }}>
                <Text style={{ color: '#9CA3AF', fontSize: 24 }}>
                    Waiting for orders...
                </Text>
            </View>
        );
    }
    
    const total = displayOrder.total;
    const currency = org?.currency || 'SAR';
    const orderNumber = displayOrder._id.slice(-6).toUpperCase();
    
    // Pending payment
    if (displayOrder.status === 'pending') {
        return (
            <View style={{
                flex: 1,
                backgroundColor: '#1E3A8A',
                justifyContent: 'center',
                alignItems: 'center',
                padding: 48,
            }}>
                <View style={{
                    width: 120,
                    height: 120,
                    borderRadius: 60,
                    backgroundColor: 'rgba(255,255,255,0.2)',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: 32,
                }}>
                    <ActivityIndicator size="large" color="white" />
                </View>
                
                <Text style={{ color: 'white', fontSize: 28, fontWeight: '700', textAlign: 'center' }}>
                    Awaiting Payment
                </Text>
                
                <Text style={{ color: 'white', opacity: 0.8, fontSize: 16, marginTop: 12, textAlign: 'center' }}>
                    Order #{orderNumber}
                </Text>
                
                <View style={{
                    backgroundColor: 'rgba(255,255,255,0.1)',
                    borderRadius: 16,
                    padding: 24,
                    marginTop: 48,
                    alignItems: 'center',
                }}>
                    <Text style={{ color: 'white', opacity: 0.7, fontSize: 14 }}>Amount Due</Text>
                    <Text style={{ color: 'white', fontSize: 48, fontWeight: '700', marginTop: 8 }}>
                        {currency} {(total / 100).toFixed(2)}
                    </Text>
                </View>
            </View>
        );
    }
    
    // Order confirmed / ready
    if (displayOrder.status === 'confirmed' || displayOrder.status === 'preparing') {
        return (
            <View style={{
                flex: 1,
                backgroundColor: '#7C3AED',
                justifyContent: 'center',
                alignItems: 'center',
                padding: 48,
            }}>
                <View style={{
                    width: 120,
                    height: 120,
                    borderRadius: 60,
                    backgroundColor: 'rgba(255,255,255,0.2)',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: 32,
                }}>
                    <Clock size={64} color="white" />
                </View>
                
                <Text style={{ color: 'white', fontSize: 28, fontWeight: '700', textAlign: 'center' }}>
                    Preparing Your Order
                </Text>
                
                <Text style={{ color: 'white', opacity: 0.8, fontSize: 16, marginTop: 12, textAlign: 'center' }}>
                    Order #{orderNumber}
                </Text>
                
                <View style={{
                    backgroundColor: 'rgba(255,255,255,0.1)',
                    borderRadius: 16,
                    padding: 24,
                    marginTop: 48,
                    alignItems: 'center',
                    width: '100%',
                }}>
                    <Text style={{ color: 'white', opacity: 0.7, fontSize: 14, marginBottom: 12 }}>
                        Your Items
                    </Text>
                    {displayOrder.items?.map((item: any, idx: number) => (
                        <View key={idx} style={{
                            flexDirection: 'row',
                            justifyContent: 'space-between',
                            width: '100%',
                            paddingVertical: 8,
                        }}>
                            <Text style={{ color: 'white', fontSize: 16 }}>
                                {item.name} × {item.quantity}
                            </Text>
                        </View>
                    ))}
                </View>
            </View>
        );
    }
    
    // Order ready
    if (displayOrder.status === 'ready') {
        return (
            <View style={{
                flex: 1,
                backgroundColor: '#10B981',
                justifyContent: 'center',
                alignItems: 'center',
                padding: 48,
            }}>
                <CheckCircle size={120} color="white" />
                
                <Text style={{ color: 'white', fontSize: 32, fontWeight: '700', marginTop: 32, textAlign: 'center' }}>
                    Order Ready!
                </Text>
                
                <View style={{
                    backgroundColor: 'rgba(255,255,255,0.2)',
                    borderRadius: 16,
                    padding: 24,
                    marginTop: 32,
                    alignItems: 'center',
                }}>
                    <Text style={{ color: 'white', fontSize: 20, fontWeight: '600' }}>
                        Order #{orderNumber}
                    </Text>
                </View>
                
                <Text style={{ color: 'white', opacity: 0.8, fontSize: 18, marginTop: 24, textAlign: 'center' }}>
                    Please proceed to pickup
                </Text>
                
                <View style={{
                    backgroundColor: 'rgba(255,255,255,0.1)',
                    borderRadius: 16,
                    padding: 24,
                    marginTop: 48,
                    alignItems: 'center',
                    width: '100%',
                }}>
                    <Text style={{ color: 'white', opacity: 0.7, fontSize: 14 }}>Total Paid</Text>
                    <Text style={{ color: 'white', fontSize: 36, fontWeight: '700', marginTop: 8 }}>
                        {currency} {(total / 100).toFixed(2)}
                    </Text>
                </View>
            </View>
        );
    }
    
    // Default
    return (
        <View style={{ flex: 1, backgroundColor: '#111827', justifyContent: 'center', alignItems: 'center' }}>
            <ActivityIndicator size="large" color="white" />
        </View>
    );
}
