import { api } from "@/convex/_generated/api";
import { useQuery } from "convex/react";
import { Stack, Link } from "expo-router";
import { ScrollView, View, Text, Pressable, RefreshControl } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useState } from "react";
import Header from "@/components/header";

function ProductCard({ product }: { product: any }) {
  const isLowStock = product.trackInventory && 
    product.currentStock !== undefined && 
    product.lowStockThreshold !== undefined &&
    product.currentStock <= product.lowStockThreshold;

  return (
    <Link href={{ pathname: "/(app)/(merchant)/products/[id]", params: { id: product._id } }} asChild>
      <Pressable
        style={{
          backgroundColor: "#fff",
          borderRadius: 12,
          padding: 16,
          marginVertical: 4,
          marginHorizontal: 16,
          borderCurve: "continuous",
          boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
          flexDirection: "row",
          alignItems: "center",
        }}
      >
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 16, fontWeight: "600" }}>
            {product.name}
          </Text>
          <Text style={{ fontSize: 13, color: "#8E8E93", marginTop: 2 }}>
            {product.description || "No description"}
          </Text>
          <View style={{ flexDirection: "row", marginTop: 8, alignItems: "center" }}>
            <Text style={{ fontSize: 16, fontWeight: "600", color: "#007AFF" }}>
              ${(product.price / 100).toFixed(2)}
            </Text>
            {product.trackInventory && (
              <Text style={{ 
                fontSize: 12, 
                color: isLowStock ? "#FF3B30" : "#34C759",
                marginLeft: 12,
                fontWeight: "500"
              }}>
                Stock: {product.currentStock}
              </Text>
            )}
            {!product.isAvailable && (
              <View style={{
                backgroundColor: "#FF3B3020",
                paddingHorizontal: 8,
                paddingVertical: 2,
                borderRadius: 4,
                marginLeft: 12,
              }}>
                <Text style={{ fontSize: 11, color: "#FF3B30" }}>Unavailable</Text>
              </View>
            )}
          </View>
        </View>
      </Pressable>
    </Link>
  );
}

function CategoryChip({ 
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

export default function ProductsScreen() {
  const insets = useSafeAreaInsets();
  const [refreshing, setRefreshing] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  // TODO: Get actual restaurant ID
  const restaurantId = "PLACEHOLDER" as any;

  const categories = useQuery(api.products.listCategories, { restaurantId });
  const products = useQuery(api.products.listProducts, { 
    restaurantId, 
    categoryId: selectedCategory as any 
  });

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
          <View className="flex-row justify-between items-center mb-4">
            <Text className="text-2xl font-bold text-black dark:text-white">
              Menu
            </Text>
            <Link href="/(app)/(merchant)/products/new" asChild>
              <Pressable
                style={{
                  backgroundColor: "#007AFF",
                  paddingHorizontal: 16,
                  paddingVertical: 8,
                  borderRadius: 8,
                }}
              >
                <Text style={{ color: "#fff", fontWeight: "600" }}>+ Add Item</Text>
              </Pressable>
            </Link>
          </View>
          
          {/* Category Filter */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-4">
            <CategoryChip 
              label="All" 
              active={selectedCategory === null} 
              onPress={() => setSelectedCategory(null)} 
            />
            {categories?.map((category) => (
              <CategoryChip 
                key={category._id}
                label={category.name} 
                active={selectedCategory === category._id} 
                onPress={() => setSelectedCategory(category._id)} 
              />
            ))}
          </ScrollView>
        </View>

        <ScrollView
          contentInsetAdjustmentBehavior="automatic"
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        >
          {products && products.length > 0 ? (
            products.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))
          ) : (
            <View style={{ 
              padding: 48, 
              alignItems: "center",
              marginHorizontal: 16,
            }}>
              <Text style={{ color: "#8E8E93", fontSize: 16 }}>
                No products found
              </Text>
              <Text style={{ color: "#8E8E93", fontSize: 14, marginTop: 8 }}>
                Add your first menu item to get started
              </Text>
            </View>
          )}
          <View style={{ height: insets.bottom + 100 }} />
        </ScrollView>
      </View>
    </>
  );
}
