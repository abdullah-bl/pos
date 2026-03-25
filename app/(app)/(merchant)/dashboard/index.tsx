import { api } from "@/convex/_generated/api";
import { useQuery } from "convex/react";
import { Stack } from "expo-router";
import { ScrollView, View, Text, RefreshControl, Platform } from "react-native";
import { useState } from "react";
import { useSafeAreaInsets } from "react-native-safe-area-context";

// Components
function StatCard({ 
  title, 
  value, 
  subtitle, 
  trend 
}: { 
  title: string; 
  value: string; 
  subtitle?: string;
  trend?: "up" | "down" | "neutral";
}) {
  const trendColor = trend === "up" ? "#34C759" : trend === "down" ? "#FF3B30" : "#8E8E93";
  
  const bgColor = Platform.OS === "ios" ? "#f2f2f7" : "#f2f2f7";
  
  return (
    <View 
      style={{
        backgroundColor: bgColor,
        borderRadius: 12,
        padding: 16,
        flex: 1,
        marginHorizontal: 4,
      }}
    >
      <Text style={{ fontSize: 12, color: "#8E8E93", marginBottom: 4 }}>
        {title}
      </Text>
      <Text style={{ fontSize: 24, fontWeight: "700", marginBottom: 4 }}>
        {value}
      </Text>
      {subtitle && (
        <Text style={{ fontSize: 11, color: trendColor }}>
          {subtitle}
        </Text>
      )}
    </View>
  );
}

function OrderItem({ order }: { order: any }) {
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
    <View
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
    </View>
  );
}

export default function MerchantDashboard() {
  const insets = useSafeAreaInsets();
  const [refreshing, setRefreshing] = useState(false);
  
  // TODO: Get the merchant's restaurant ID
  const restaurantId = "PLACEHOLDER" as any;
  
  const stats = useQuery(api.analytics.getTodayStats, { restaurantId });
  const activeOrders = useQuery(api.orders.getActiveOrders, { restaurantId });
  const todayOrders = useQuery(api.orders.getTodayOrders, { restaurantId });

  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1000);
  };

  const formatCurrency = (cents: number) => `$${(cents / 100).toFixed(2)}`;

  return (
    <>
      <Stack.Screen 
        options={{ 
          title: "Dashboard",
          headerLargeTitle: true,
        }} 
      />
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        style={{ flex: 1 }}
      >
        <View style={{ paddingTop: 16 }}>
          {/* Stats Row */}
          <View style={{ flexDirection: "row", paddingHorizontal: 12, marginBottom: 16 }}>
            <StatCard
              title="Today's Revenue"
              value={stats ? formatCurrency(stats.totalRevenue) : "$0.00"}
              subtitle={stats ? `${stats.completedOrders} orders` : undefined}
            />
            <StatCard
              title="Active Orders"
              value={activeOrders?.length?.toString() || "0"}
              subtitle={activeOrders && activeOrders.length > 0 ? "Preparing" : undefined}
            />
          </View>

          <View style={{ flexDirection: "row", paddingHorizontal: 12, marginBottom: 24 }}>
            <StatCard
              title="Total Orders"
              value={stats?.totalOrders?.toString() || "0"}
              subtitle={stats ? `${stats.cancelledOrders} cancelled` : undefined}
            />
            <StatCard
              title="Avg Order"
              value={stats ? formatCurrency(stats.averageOrderValue) : "$0.00"}
            />
          </View>

          {/* Active Orders Section */}
          <View style={{ marginBottom: 24 }}>
            <Text style={{ 
              fontSize: 20, 
              fontWeight: "700", 
              marginHorizontal: 16, 
              marginBottom: 12 
            }}>
              Active Orders
            </Text>
            {activeOrders && activeOrders.length > 0 ? (
              activeOrders.map((order) => (
                <OrderItem key={order._id} order={order} />
              ))
            ) : (
              <View style={{ 
                padding: 32, 
                alignItems: "center",
                backgroundColor: "#f2f2f7",
                marginHorizontal: 16,
                borderRadius: 12,
              }}>
                <Text style={{ color: "#8E8E93", fontSize: 16 }}>
                  No active orders
                </Text>
              </View>
            )}
          </View>

          {/* Recent Orders Section */}
          <View style={{ paddingBottom: insets.bottom + 100 }}>
            <Text style={{ 
              fontSize: 20, 
              fontWeight: "700", 
              marginHorizontal: 16, 
              marginBottom: 12 
            }}>
              Recent Orders
            </Text>
            {todayOrders && todayOrders.length > 0 ? (
              todayOrders.slice(0, 5).map((order) => (
                <OrderItem key={order._id} order={order} />
              ))
            ) : (
              <View style={{ 
                padding: 32, 
                alignItems: "center",
                backgroundColor: "#f2f2f7",
                marginHorizontal: 16,
                borderRadius: 12,
              }}>
                <Text style={{ color: "#8E8E93", fontSize: 16 }}>
                  No orders today
                </Text>
              </View>
            )}
          </View>
        </View>
      </ScrollView>
    </>
  );
}
