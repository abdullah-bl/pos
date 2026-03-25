import { api } from "@/convex/_generated/api";
import { useQuery, useMutation } from "convex/react";
import { Stack } from "expo-router";
import { ScrollView, View, Text, Pressable, RefreshControl, Alert } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useState } from "react";
import Header from "@/components/header";

function TableCard({ 
  table, 
  onPress 
}: { 
  table: any; 
  onPress: () => void;
}) {
  const statusColors: Record<string, string> = {
    available: "#34C759",
    occupied: "#FF3B30",
    reserved: "#FF9500",
    cleaning: "#5856D6",
  };

  return (
    <Pressable
      onPress={onPress}
      style={{
        backgroundColor: "#fff",
        borderRadius: 12,
        padding: 16,
        marginVertical: 4,
        marginHorizontal: 16,
        borderCurve: "continuous",
        boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
        borderLeftWidth: 4,
        borderLeftColor: statusColors[table.status],
      }}
    >
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
        <View>
          <Text style={{ fontSize: 18, fontWeight: "600" }}>
            Table {table.number}
          </Text>
          <Text style={{ fontSize: 13, color: "#8E8E93", marginTop: 2 }}>
            Capacity: {table.capacity} • {table.section || "Main"}
          </Text>
        </View>
        <View
          style={{
            backgroundColor: `${statusColors[table.status]}20`,
            paddingHorizontal: 12,
            paddingVertical: 6,
            borderRadius: 8,
          }}
        >
          <Text style={{ fontSize: 13, color: statusColors[table.status], fontWeight: "600" }}>
            {table.status.charAt(0).toUpperCase() + table.status.slice(1)}
          </Text>
        </View>
      </View>
    </Pressable>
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

export default function TablesScreen() {
  const insets = useSafeAreaInsets();
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<string | null>(null);

  // TODO: Get actual restaurant ID
  const restaurantId = "PLACEHOLDER" as any;

  const tables = useQuery(api.tables.listTables, { restaurantId });
  const updateStatus = useMutation(api.tables.updateTableStatus);

  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1000);
  };

  const handleTablePress = (table: any) => {
    const options = [
      { text: "Cancel", style: "cancel" as const },
      { text: "Available", onPress: () => updateStatus({ id: table._id, status: "available" }) },
      { text: "Occupied", onPress: () => updateStatus({ id: table._id, status: "occupied" }) },
      { text: "Reserved", onPress: () => updateStatus({ id: table._id, status: "reserved" }) },
      { text: "Cleaning", onPress: () => updateStatus({ id: table._id, status: "cleaning" }) },
    ];

    Alert.alert(
      `Table ${table.number}`,
      `Current status: ${table.status}`,
      options
    );
  };

  const filteredTables = tables?.filter(table => 
    filter === null || table.status === filter
  );

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <View className="flex-1 bg-white dark:bg-black" style={{ paddingTop: insets.top }}>
        <Header />
        <View className="px-4 py-2">
          <View className="flex-row justify-between items-center mb-4">
            <Text className="text-2xl font-bold text-black dark:text-white">
              Tables
            </Text>
            <Pressable
              onPress={() => {}}
              style={{
                backgroundColor: "#007AFF",
                paddingHorizontal: 16,
                paddingVertical: 8,
                borderRadius: 8,
              }}
            >
              <Text style={{ color: "#fff", fontWeight: "600" }}>+ Add Table</Text>
            </Pressable>
          </View>
          
          {/* Status Filter */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-4">
            <FilterChip 
              label="All" 
              active={filter === null} 
              onPress={() => setFilter(null)} 
            />
            <FilterChip 
              label="Available" 
              active={filter === "available"} 
              onPress={() => setFilter("available")} 
            />
            <FilterChip 
              label="Occupied" 
              active={filter === "occupied"} 
              onPress={() => setFilter("occupied")} 
            />
            <FilterChip 
              label="Reserved" 
              active={filter === "reserved"} 
              onPress={() => setFilter("reserved")} 
            />
            <FilterChip 
              label="Cleaning" 
              active={filter === "cleaning"} 
              onPress={() => setFilter("cleaning")} 
            />
          </ScrollView>
        </View>

        <ScrollView
          contentInsetAdjustmentBehavior="automatic"
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        >
          {filteredTables && filteredTables.length > 0 ? (
            filteredTables.map((table) => (
              <TableCard 
                key={table._id} 
                table={table} 
                onPress={() => handleTablePress(table)}
              />
            ))
          ) : (
            <View style={{ 
              padding: 48, 
              alignItems: "center",
              marginHorizontal: 16,
            }}>
              <Text style={{ color: "#8E8E93", fontSize: 16 }}>
                No tables found
              </Text>
              <Text style={{ color: "#8E8E93", fontSize: 14, marginTop: 8 }}>
                Add tables to start accepting orders
              </Text>
            </View>
          )}
          <View style={{ height: insets.bottom + 100 }} />
        </ScrollView>
      </View>
    </>
  );
}
