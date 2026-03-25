import { Stack } from 'expo-router/stack';
import { ScrollView, Text, View, TouchableOpacity, FlatList, ActivityIndicator, RefreshControl } from 'react-native';
import { useQuery, useMutation } from 'convex/react';
import { api } from '@/convex/_generated/api';
import { useState, useCallback } from 'react';
import { Clock, ChefHat, CheckCircle, Package } from 'lucide-react-native';

const STATUS_CONFIG = {
    pending: { color: '#F59E0B', bg: '#FEF3C7', label: 'Pending' },
    confirmed: { color: '#3B82F6', bg: '#DBEAFE', label: 'Confirmed' },
    preparing: { color: '#8B5CF6', bg: '#EDE9FE', label: 'Preparing' },
    ready: { color: '#10B981', bg: '#D1FAE5', label: 'Ready' },
    served: { color: '#6B7280', bg: '#F3F4F6', label: 'Served' },
};

export default function KitchenScreen() {
    const user = useQuery(api.user.current);
    const organizations = useQuery(api.organizations.list, user ? {} : 'skip');
    const org = organizations?.[0];
    const branches = useQuery(api.branches.list, org ? { organizationId: org._id } : 'skip');
    const branch = branches?.[0];
    
    const [refreshing, setRefreshing] = useState(false);
    
    const orders = useQuery(
        api.orders.active,
        branch ? { branchId: branch._id } : 'skip'
    );
    
    const updateStatus = useMutation(api.orders.updateStatus);
    
    const onRefresh = useCallback(() => {
        setRefreshing(true);
        setTimeout(() => setRefreshing(false), 1000);
    }, []);
    
    const handleUpdateStatus = async (orderId: string, newStatus: string) => {
        try {
            await updateStatus({
                orderId: orderId as any,
                status: newStatus as any,
            });
        } catch (error) {
            console.error('Failed to update status:', error);
        }
    };
    
    const formatTime = (timestamp: number) => {
        const date = new Date(timestamp);
        const now = new Date();
        const diffMs = now.getTime() - date.getTime();
        const diffMins = Math.floor(diffMs / 60000);
        
        if (diffMins < 1) return 'Just now';
        if (diffMins < 60) return `${diffMins}m ago`;
        
        const diffHours = Math.floor(diffMins / 60);
        if (diffHours < 24) return `${diffHours}h ago`;
        
        return date.toLocaleDateString();
    };
    
    const getNextStatus = (currentStatus: string) => {
        const flow = ['pending', 'confirmed', 'preparing', 'ready', 'served'];
        const currentIndex = flow.indexOf(currentStatus);
        return currentIndex < flow.length - 1 ? flow[currentIndex + 1] : null;
    };
    
    const getActionLabel = (status: string) => {
        switch (status) {
            case 'pending': return 'Confirm';
            case 'confirmed': return 'Start Preparing';
            case 'preparing': return 'Mark Ready';
            case 'ready': return 'Mark Served';
            default: return null;
        }
    };

    if (!branch) {
        return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                <ActivityIndicator size="large" />
            </View>
        );
    }

    return (
        <>
            <Stack.Screen
                options={{
                    title: 'Kitchen',
                    headerRight: () => (
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                            <Clock size={16} color="#6B7280" />
                            <Text style={{ color: '#6B7280' }}>
                                {orders?.length || 0} active
                            </Text>
                        </View>
                    ),
                }}
            />
            
            <FlatList
                data={orders}
                keyExtractor={(item) => item._id}
                contentContainerStyle={{ padding: 16 }}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                }
                ListEmptyComponent={
                    <View style={{ 
                        flex: 1, 
                        alignItems: 'center', 
                        justifyContent: 'center',
                        paddingVertical: 64,
                    }}>
                        <ChefHat size={64} color="#D1D5DB" />
                        <Text style={{ color: '#6B7280', marginTop: 16, fontSize: 16 }}>
                            No active orders
                        </Text>
                        <Text style={{ color: '#9CA3AF', marginTop: 4 }}>
                            Pull down to refresh
                        </Text>
                    </View>
                }
                renderItem={({ item }) => {
                    const config = STATUS_CONFIG[item.status as keyof typeof STATUS_CONFIG] || STATUS_CONFIG.pending;
                    const nextStatus = getNextStatus(item.status);
                    const actionLabel = getActionLabel(item.status);
                    
                    return (
                        <View style={{
                            backgroundColor: 'white',
                            borderRadius: 16,
                            padding: 16,
                            marginBottom: 12,
                            shadowColor: '#000',
                            shadowOffset: { width: 0, height: 1 },
                            shadowOpacity: 0.05,
                            shadowRadius: 2,
                            elevation: 2,
                        }}>
                            {/* Header */}
                            <View style={{ 
                                flexDirection: 'row', 
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                marginBottom: 12,
                            }}>
                                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                                    <View style={{
                                        width: 48,
                                        height: 48,
                                        borderRadius: 12,
                                        backgroundColor: config.bg,
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                    }}>
                                        <Package size={24} color={config.color} />
                                    </View>
                                    
                                    <View>
                                        <Text style={{ fontWeight: '700', fontSize: 16 }}>
                                            Order #{item._id.slice(-6).toUpperCase()}
                                        </Text>
                                        <Text style={{ color: '#6B7280', fontSize: 12 }}>
                                            {formatTime(item.createdAt)}
                                        </Text>
                                    </View>
                                </View>
                                
                                <View style={{
                                    backgroundColor: config.bg,
                                    paddingHorizontal: 12,
                                    paddingVertical: 6,
                                    borderRadius: 20,
                                }}>
                                    <Text style={{ 
                                        color: config.color,
                                        fontWeight: '600',
                                        fontSize: 12,
                                    }}>
                                        {config.label}
                                    </Text>
                                </View>
                            </View>
                            
                            {/* Order Type & Table */}
                            <View style={{ flexDirection: 'row', gap: 8, marginBottom: 12 }}>
                                <View style={{
                                    backgroundColor: '#F3F4F6',
                                    paddingHorizontal: 8,
                                    paddingVertical: 4,
                                    borderRadius: 4,
                                }}>
                                    <Text style={{ fontSize: 12, textTransform: 'capitalize' }}>
                                        {item.type.replace('_', ' ')}
                                    </Text>
                                </View>
                                
                                {item.tableNumber && (
                                    <View style={{
                                        backgroundColor: '#DBEAFE',
                                        paddingHorizontal: 8,
                                        paddingVertical: 4,
                                        borderRadius: 4,
                                    }}>
                                        <Text style={{ fontSize: 12, color: '#1E40AF' }}>
                                            Table {item.tableNumber}
                                        </Text>
                                    </View>
                                )}
                            </View>
                            
                            {/* Items */}
                            <View style={{ marginBottom: 12 }}>
                                {item.items?.map((orderItem: any, idx: number) => (
                                    <View 
                                        key={idx}
                                        style={{ 
                                            flexDirection: 'row', 
                                            justifyContent: 'space-between',
                                            paddingVertical: 6,
                                            borderBottomWidth: idx < item.items.length - 1 ? 1 : 0,
                                            borderBottomColor: '#F3F4F6',
                                        }}
                                    >
                                        <Text style={{ color: '#374151' }}>
                                            • {orderItem.name} × {orderItem.quantity}
                                        </Text>
                                        <Text style={{ color: '#6B7280', fontSize: 12 }}>
                                            {orderItem.status}
                                        </Text>
                                    </View>
                                ))}
                            </View>
                            
                            {/* Note */}
                            {item.customerNote && (
                                <View style={{
                                    backgroundColor: '#FEF3C7',
                                    padding: 8,
                                    borderRadius: 8,
                                    marginBottom: 12,
                                }}>
                                    <Text style={{ fontSize: 12, color: '#92400E' }}>
                                        📝 {item.customerNote}
                                    </Text>
                                </View>
                            )}
                            
                            {/* Total */}
                            <View style={{
                                flexDirection: 'row',
                                justifyContent: 'space-between',
                                marginBottom: 12,
                            }}>
                                <Text style={{ fontWeight: '600' }}>Total</Text>
                                <Text style={{ fontWeight: '700', fontSize: 16 }}>
                                    {org?.currency} {(item.total / 100).toFixed(2)}
                                </Text>
                            </View>
                            
                            {/* Action Button */}
                            {nextStatus && actionLabel && (
                                <TouchableOpacity
                                    style={{
                                        backgroundColor: config.color,
                                        padding: 12,
                                        borderRadius: 8,
                                        alignItems: 'center',
                                    }}
                                    onPress={() => handleUpdateStatus(item._id, nextStatus)}
                                >
                                    <Text style={{ color: 'white', fontWeight: '600' }}>
                                        {actionLabel}
                                    </Text>
                                </TouchableOpacity>
                            )}
                        </View>
                    );
                }}
            />
        </>
    );
}
