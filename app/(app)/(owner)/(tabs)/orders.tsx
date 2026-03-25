import { api } from "@/convex/_generated/api";
import { useQuery } from "convex/react";
import { View, Text, FlatList, TouchableOpacity, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Clock, CheckCircle, XCircle } from 'lucide-react-native';

const STATUS_CONFIG = {
    pending: { color: 'yellow', icon: Clock },
    preparing: { color: 'blue', icon: Clock },
    ready: { color: 'green', icon: CheckCircle },
    completed: { color: 'gray', icon: CheckCircle },
    cancelled: { color: 'red', icon: XCircle },
};

export default function OrdersScreen() {
    const user = useQuery(api.user.current);
    const organizations = useQuery(api.organizations.list, user ? {} : "skip");
    const org = organizations?.[0];
    const branches = useQuery(api.branches.list, org ? { organizationId: org._id } : "skip");
    const branch = branches?.[0];
    
    const orders = useQuery(
        api.orders.list,
        branch ? { branchId: branch._id } : "skip"
    );

    if (!orders) {
        return (
            <View className="flex-1 justify-center items-center">
                <ActivityIndicator size="large" />
            </View>
        );
    }

    return (
        <SafeAreaView className="flex-1 bg-gray-50">
            <View className="bg-white px-4 py-3 border-b border-gray-200">
                <Text className="text-xl font-bold">Orders</Text>
            </View>

            <FlatList
                data={orders}
                keyExtractor={(item) => item._id}
                contentContainerStyle={{ padding: 16 }}
                renderItem={({ item }) => {
                    const config = STATUS_CONFIG[item.status as keyof typeof STATUS_CONFIG];
                    const Icon = config?.icon ?? Clock;
                    
                    return (
                        <TouchableOpacity className="bg-white rounded-xl p-4 mb-3 shadow-sm">
                            <View className="flex-row items-center justify-between">
                                <View className="flex-row items-center">
                                    <View className={`w-10 h-10 bg-${config?.color}-100 rounded-lg items-center justify-center`}>
                                        <Icon size={20} color={config?.color === 'yellow' ? '#ca8a04' : config?.color === 'blue' ? '#2563eb' : config?.color === 'green' ? '#16a34a' : config?.color === 'red' ? '#dc2626' : '#6b7280'} />
                                    </View>
                                    <View className="ml-3">
                                        <Text className="font-semibold">Order #{item._id.slice(-6)}</Text>
                                        <Text className="text-gray-500 text-sm">
                                            {item.type.replace('_', ' ')}
                                        </Text>
                                    </View>
                                </View>
                                <Text className="font-bold text-lg">
                                    ${(item.total / 100).toFixed(2)}
                                </Text>
                            </View>
                        </TouchableOpacity>
                    );
                }}
            />
        </SafeAreaView>
    );
}
