import { api } from "@/convex/_generated/api";
import { useQuery } from "convex/react";
import { Stack, Link } from "expo-router";
import { ScrollView, View, Text, Pressable, RefreshControl } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useState } from "react";
import Header from "@/components/header";

function OrderCard({ order }: { order: any }) {
  const statusColors: Record<string, string> = {
    pending: "#FF9500",
    confirmed: "#007AFF",
    preparing: "#5856D6",
    ready: "#34C759",
    served: "#30B0C7",
    completed: "#8E8E93",
    cancelled: "#FF3B30",
  };

  return (
    <Link href={{ pathname: "/(app)/(merchant)/orders/[id]", params: { id: order._id } }} asChild>
      <Pressable
        style={{
          backgroundColor: "#fff",
          borderRadius: 12,
          padding: 16,
          marginVertical: 4,
          marginHorizontal: 16,
          borderCurve: "continuous",
          boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
        }}
      >
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
          <View>
            <Text style={{ fontSize: 16, fontWeight: "600" }}>
              Order #{order._id.slice(-6).toUpperCase()}
            </Text>
            <Text style={{ fontSize: 13, color: "#8E8E93", marginTop: 2 }}>
              {order.guestName || "Guest"} • {new Date(order.createdAt).toLocaleTimeString()}
            </Text>
          </View>
          <View
            style={{
              backgroundColor: `${statusColors[order.status]}20`,
              paddingHorizontal: 8,
              paddingVertical: 4,
              borderRadius: 6,
            }}
          >
            <Text style={{ fontSize: 12, color: statusColors[order.status], fontWeight: "500" }}>
              {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
            </Text>
          </View>
        </View>
        <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 12 }}>
          <Text style={{ fontSize: 14, color: "#8E8E93" }}>
            {order.orderType.replace("_", " ").toUpperCase()}
          </Text>
          <Text style={{ fontSize: 16, fontWeight: "600" }}>
            ${(order.total / 100).toFixed(2)}
          </Text>
        </View>
      </Pressable>
    </Link>
  );
}

function FilterChip({ 
  label, 
  active, 
  onPress 
}: { 
  label: string; 
  active: boolean; 
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={{
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        backgroundColor: active ? "#007AFF" : "#f2f2f7",
        marginRight: 8,
      }}
    >
      <Text style={{ 
        fontSize: 14, 
        fontWeight: "500",
        color: active ? "#fff" : "#333"
      }}>
        {label}
      </Text>
    </Pressable>
  );
}

export default function OrdersScreen() {
  const insets = useSafeAreaInsets();
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<string | null>("active");

  // TODO: Get actual restaurant ID
  const restaurantId = "PLACEHOLDER" as any;

  const orders = useQuery(
    api.orders.listOrders, 
    { 
      restaurantId, 
      status: filter === "active" ? undefined : (filter as any),
      limit: 50 
    }
  );

  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1000);
  };

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <View className="flex-1 bg-white dark:bg-black" style={{ paddingTop: insets.top }}>
        <Header />
        <View className="px-4 py-2">
          <Text className="text-2xl font-bold text-black dark:text-white mb-4">
            Orders
          </Text>
          
          {/* Filter Chips */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-4">
            <FilterChip label="Active" active={filter === "active"} onPress={() => setFilter("active")} />
            <FilterChip label="Pending" active={filter === "pending"} onPress={() => setFilter("pending")} />
            <FilterChip label="Preparing" active={filter === "preparing"} onPress={() => setFilter("preparing")} />
            <FilterChip label="Ready" active={filter === "ready"} onPress={() => setFilter("ready")} />
            <FilterChip label="Completed" active={filter === "completed"} onPress={() => setFilter("completed")} />
            <FilterChip label="All" active={filter === null} onPress={() => setFilter(null)} />
          </ScrollView>
        </View>

        <ScrollView
          contentInsetAdjustmentBehavior="automatic"
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        >
          {orders && orders.length > 0 ? (
            orders.map((order) => (
              <OrderCard key={order._id} order={order} />
            ))
          ) : (
            <View style={{ 
              padding: 48, 
              alignItems: "center",
              marginHorizontal: 16,
            }}>
              <Text style={{ color: "#8E8E93", fontSize: 16 }}>
                No orders found
              </Text>
            </View>
          )}
          <View style={{ height: insets.bottom + 100 }} />
        </ScrollView>
      </View>
    </>
  );
}
