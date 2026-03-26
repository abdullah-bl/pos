import { ScrollView, Text, View, TouchableOpacity } from 'react-native';
import { useQuery } from 'convex/react';
import { api } from '@/convex/_generated/api';
import { Store, Users, ShoppingBag, TrendingUp, Plus } from 'lucide-react-native';

export default function OwnerDashboard() {
    const user = useQuery(api.user.current);
    const organizations = useQuery(api.organizations.list, user ? {} : 'skip');
    const org = organizations?.[0];
    const branches = useQuery(api.branches.list, org ? { organizationId: org._id } : 'skip');
    const branch = branches?.[0];
    const stats = useQuery(api.branches.stats, branch ? { branchId: branch._id } : 'skip');

    if (!org) {
        return (
            <ScrollView 
                contentInsetAdjustmentBehavior="automatic"
                className="flex-1 bg-white"
                contentContainerStyle={{ padding: 24 }}
            >
                <View className="items-center justify-center py-12">
                    <Store size={48} color="#9CA3AF" />
                    <Text className="text-xl font-bold mt-4 mb-2">Create your business</Text>
                    <Text className="text-gray-500 text-center mb-6">
                        Get started with TinyPOS in minutes
                    </Text>
                    <TouchableOpacity 
                        style={{ 
                            backgroundColor: '#3B82F6',
                            paddingHorizontal: 24,
                            paddingVertical: 12,
                            borderRadius: 12 
                        }}
                    >
                        <Text className="text-white font-semibold">Get Started</Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>
        );
    }

    return (
        <ScrollView 
            contentInsetAdjustmentBehavior="automatic"
            className="flex-1 bg-gray-50"
            contentContainerStyle={{ padding: 16, gap: 16 }}
        >
            {/* Header */}
            <View className="px-2">
                <Text className="text-2xl font-bold">{org.name}</Text>
                <Text className="text-gray-500">{branches?.length ?? 0} branches</Text>
            </View>

            {/* Stats Grid */}
            <View style={{ flexDirection: 'row', gap: 12 }}>
                <View style={{ flex: 1, backgroundColor: 'white', borderRadius: 16, padding: 16 }}>
                    <Text className="text-gray-500 text-sm">Today's Revenue</Text>
                    <Text className="text-2xl font-bold mt-1" selectable>
                        ${((stats?.totalRevenue ?? 0) / 100).toFixed(2)} {org.currency}
                    </Text>
                </View>
                <View style={{ flex: 1, backgroundColor: 'white', borderRadius: 16, padding: 16 }}>
                    <Text className="text-gray-500 text-sm">Orders</Text>
                    <Text className="text-2xl font-bold mt-1" selectable>
                        {stats?.completedOrders ?? 0}
                    </Text>
                </View>
            </View>

            {/* Status Cards */}
            <View style={{ flexDirection: 'row', gap: 12 }}>
                <View style={{ 
                    flex: 1, 
                    backgroundColor: '#FEF3C7', 
                    borderRadius: 16, 
                    padding: 16 
                }}>
                    <Text className="text-yellow-600 text-sm">Pending</Text>
                    <Text className="text-2xl font-bold text-yellow-700 mt-1">
                        {stats?.pending ?? 0}
                    </Text>
                </View>
                <View style={{ 
                    flex: 1, 
                    backgroundColor: '#DBEAFE', 
                    borderRadius: 16, 
                    padding: 16 
                }}>
                    <Text className="text-blue-600 text-sm">Preparing</Text>
                    <Text className="text-2xl font-bold text-blue-700 mt-1">
                        {stats?.preparing ?? 0}
                    </Text>
                </View>
            </View>

            {/* Quick Actions */}
            <View>
                <Text className="text-lg font-semibold mb-3">Quick Actions</Text>
                
                <TouchableOpacity 
                    style={{ 
                        flexDirection: 'row',
                        alignItems: 'center',
                        backgroundColor: 'white',
                        borderRadius: 16,
                        padding: 16,
                        marginBottom: 8
                    }}
                >
                    <View style={{ 
                        width: 40, 
                        height: 40, 
                        backgroundColor: '#DBEAFE', 
                        borderRadius: 12,
                        alignItems: 'center',
                        justifyContent: 'center'
                    }}>
                        <ShoppingBag size={20} color="#3B82F6" />
                    </View>
                    <Text className="ml-3 font-medium flex-1">View Orders</Text>
                    <Text className="text-gray-400">→</Text>
                </TouchableOpacity>

                <TouchableOpacity 
                    style={{ 
                        flexDirection: 'row',
                        alignItems: 'center',
                        backgroundColor: 'white',
                        borderRadius: 16,
                        padding: 16,
                        marginBottom: 8
                    }}
                >
                    <View style={{ 
                        width: 40, 
                        height: 40, 
                        backgroundColor: '#D1FAE5', 
                        borderRadius: 12,
                        alignItems: 'center',
                        justifyContent: 'center'
                    }}>
                        <Store size={20} color="#10B981" />
                    </View>
                    <Text className="ml-3 font-medium flex-1">Manage Products</Text>
                    <Text className="text-gray-400">→</Text>
                </TouchableOpacity>

                <TouchableOpacity 
                    style={{ 
                        flexDirection: 'row',
                        alignItems: 'center',
                        backgroundColor: 'white',
                        borderRadius: 16,
                        padding: 16
                    }}
                >
                    <View style={{ 
                        width: 40, 
                        height: 40, 
                        backgroundColor: '#E9D5FF', 
                        borderRadius: 12,
                        alignItems: 'center',
                        justifyContent: 'center'
                    }}>
                        <Users size={20} color="#9333EA" />
                    </View>
                    <Text className="ml-3 font-medium flex-1">Manage Staff</Text>
                    <Text className="text-gray-400">→</Text>
                </TouchableOpacity>
            </View>
        </ScrollView>
    );
}
