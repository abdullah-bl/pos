'use client';

import { api } from "@/convex/_generated/api";
import { useQuery, useMutation } from "convex/react";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { useOrderStore } from "@/stores/order-store";
import { ScrollView, View, Text, Pressable, TextInput, Image, ActivityIndicator } from "react-native";

// Web-specific styles for customer ordering
function ProductCard({ 
  product, 
  onAdd 
}: { 
  product: any; 
  onAdd: (product: any) => void;
}) {
  return (
    <Pressable
      onPress={() => onAdd(product)}
      style={{
        backgroundColor: "#fff",
        borderRadius: 12,
        overflow: "hidden",
        marginBottom: 12,
        boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
      }}
    >
      {product.imageUrl && (
        <Image
          source={{ uri: product.imageUrl }}
          style={{ width: "100%", height: 150 }}
          resizeMode="cover"
        />
      )}
      <View style={{ padding: 16 }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" }}>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 16, fontWeight: "600", marginBottom: 4 }}>
              {product.name}
            </Text>
            <Text style={{ fontSize: 14, color: "#666" }} numberOfLines={2}>
              {product.description || "No description"}
            </Text>
          </View>
          <Text style={{ fontSize: 18, fontWeight: "700", color: "#007AFF", marginLeft: 8 }}>
            ${(product.price / 100).toFixed(2)}
          </Text>
        </View>
        
        {product.dietary && product.dietary.length > 0 && (
          <View style={{ flexDirection: "row", marginTop: 8, flexWrap: "wrap" }}>
            {product.dietary.map((d: string) => (
              <View
                key={d}
                style={{
                  backgroundColor: "#E8F5E9",
                  paddingHorizontal: 8,
                  paddingVertical: 4,
                  borderRadius: 4,
                  marginRight: 4,
                  marginBottom: 4,
                }}
              >
                <Text style={{ fontSize: 11, color: "#2E7D32" }}>{d}</Text>
              </View>
            ))}
          </View>
        )}
        
        {product.allergens && product.allergens.length > 0 && (
          <View style={{ flexDirection: "row", marginTop: 4, flexWrap: "wrap" }}>
            {product.allergens.map((a: string) => (
              <View
                key={a}
                style={{
                  backgroundColor: "#FFEBEE",
                  paddingHorizontal: 8,
                  paddingVertical: 4,
                  borderRadius: 4,
                  marginRight: 4,
                  marginBottom: 4,
                }}
              >
                <Text style={{ fontSize: 11, color: "#C62828" }}>⚠️ {a}</Text>
              </View>
            ))}
          </View>
        )}
      </View>
    </Pressable>
  );
}

function CartSummary() {
  const { items, getCartTotal, getItemCount, setCartOpen } = useOrderStore();
  
  if (items.length === 0) return null;
  
  return (
    <Pressable
      onPress={() => setCartOpen(true)}
      style={{
        position: "fixed",
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: "#007AFF",
        padding: 16,
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "center" }}>
        <View
          style={{
            backgroundColor: "rgba(255,255,255,0.2)",
            borderRadius: 20,
            width: 32,
            height: 32,
            alignItems: "center",
            justifyContent: "center",
            marginRight: 12,
          }}
        >
          <Text style={{ color: "#fff", fontWeight: "600" }}>{getItemCount()}</Text>
        </View>
        <Text style={{ color: "#fff", fontSize: 16, fontWeight: "600" }}>
          View Order
        </Text>
      </View>
      <Text style={{ color: "#fff", fontSize: 18, fontWeight: "700" }}>
        ${(getCartTotal() / 100).toFixed(2)}
      </Text>
    </Pressable>
  );
}

export default function CustomerOrderPage() {
  const params = useLocalSearchParams();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [guestName, setGuestName] = useState("");
  const [showGuestForm, setShowGuestForm] = useState(false);
  
  const { session, setSession, items, addItem } = useOrderStore();
  
  // Parse QR code or slug params
  const slug = params.slug as string[];
  const qrCode = slug?.[0];
  const restaurantSlug = params.restaurant as string;
  
  // Fetch restaurant by slug or QR code
  const restaurant = useQuery(
    api.orders.getRestaurantBySlug,
    restaurantSlug ? { slug: restaurantSlug } : "skip"
  );
  
  const table = useQuery(
    api.orders.getTableByQR,
    qrCode ? { qrCode } : "skip"
  );
  
  const menu = useQuery(
    api.orders.getMenu,
    restaurant?._id ? { restaurantId: restaurant._id } : "skip"
  );
  
  const createSession = useMutation(api.orders.createSession);
  
  // Initialize session from QR code
  useEffect(() => {
    if (table && !session.sessionId) {
      setSession({
        restaurantId: table.restaurant._id,
        tableId: table.table._id,
        tableNumber: table.table.number,
        restaurantName: table.restaurant.name,
        orderType: 'table',
      });
      setShowGuestForm(true);
    }
    setIsLoading(false);
  }, [table, session.sessionId]);
  
  const handleStartSession = async () => {
    if (!table || !guestName) return;
    
    try {
      const sessionId = await createSession({
        restaurantId: table.restaurant._id,
        tableId: table.table._id,
        sessionType: "table",
        guestName,
        guestCount: 2, // Default, could be a form field
      });
      
      setSession({
        sessionId,
        restaurantId: table.restaurant._id,
        tableId: table.table._id,
        tableNumber: table.table.number,
        restaurantName: table.restaurant.name,
        orderType: 'table',
        guestName,
        guestCount: 2,
      });
      
      setShowGuestForm(false);
    } catch (error) {
      console.error("Failed to create session:", error);
    }
  };
  
  const handleAddToCart = (product: any) => {
    addItem({
      productId: product._id,
      name: product.name,
      price: product.price,
      quantity: 1,
      imageUrl: product.imageUrl,
    });
  };
  
  if (isLoading) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
        <ActivityIndicator size="large" />
        <Text style={{ marginTop: 16 }}>Loading menu...</Text>
      </View>
    );
  }
  
  // Guest info form
  if (showGuestForm) {
    return (
      <View style={{ flex: 1, backgroundColor: "#f5f5f5", padding: 24 }}>
        <View style={{ flex: 1, justifyContent: "center" }}>
          <Text style={{ fontSize: 28, fontWeight: "700", marginBottom: 8, textAlign: "center" }}>
            Welcome{table?.restaurant?.name ? ` to ${table.restaurant.name}` : ""}
          </Text>
          {table?.table?.number && (
            <Text style={{ fontSize: 18, color: "#666", marginBottom: 32, textAlign: "center" }}>
              Table {table.table.number}
            </Text>
          )}
          
          <Text style={{ fontSize: 16, marginBottom: 8 }}>Your Name</Text>
          <TextInput
            value={guestName}
            onChangeText={setGuestName}
            placeholder="Enter your name"
            style={{
              backgroundColor: "#fff",
              padding: 16,
              borderRadius: 12,
              fontSize: 16,
              marginBottom: 24,
              boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
            }}
          />
          
          <Pressable
            onPress={handleStartSession}
            disabled={!guestName}
            style={{
              backgroundColor: guestName ? "#007AFF" : "#ccc",
              padding: 16,
              borderRadius: 12,
              alignItems: "center",
            }}
          >
            <Text style={{ color: "#fff", fontSize: 18, fontWeight: "600" }}>
              Start Ordering
            </Text>
          </Pressable>
        </View>
      </View>
    );
  }
  
  // Main menu view
  return (
    <View style={{ flex: 1, backgroundColor: "#f5f5f5" }}>
      {/* Header */}
      <View
        style={{
          backgroundColor: "#fff",
          padding: 16,
          paddingTop: 48,
          borderBottomWidth: 1,
          borderBottomColor: "#e0e0e0",
        }}
      >
        <Text style={{ fontSize: 24, fontWeight: "700" }}>
          {session.restaurantName || restaurant?.name || "Menu"}
        </Text>
        {session.tableNumber && (
          <Text style={{ fontSize: 14, color: "#666", marginTop: 4 }}>
            Table {session.tableNumber}
          </Text>
        )}
        {session.guestName && (
          <Text style={{ fontSize: 14, color: "#666" }}>
            Guest: {session.guestName}
          </Text>
        )}
      </View>
      
      {/* Menu */}
      <ScrollView style={{ flex: 1, padding: 16 }}>
        {menu?.categories?.map((category: any) => (
          <View key={category._id} style={{ marginBottom: 24 }}>
            <Text style={{ fontSize: 20, fontWeight: "700", marginBottom: 12 }}>
              {category.name}
            </Text>
            {menu.products
              ?.filter((p: any) => p.categoryId === category._id)
              .map((product: any) => (
                <ProductCard
                  key={product._id}
                  product={product}
                  onAdd={handleAddToCart}
                />
              ))}
          </View>
        ))}
        
        {/* Uncategorized items */}
        {menu?.products?.filter((p: any) => !p.categoryId).length > 0 && (
          <View style={{ marginBottom: 24 }}>
            <Text style={{ fontSize: 20, fontWeight: "700", marginBottom: 12 }}>
              Other
            </Text>
            {menu.products
              ?.filter((p: any) => !p.categoryId)
              .map((product: any) => (
                <ProductCard
                  key={product._id}
                  product={product}
                  onAdd={handleAddToCart}
                />
              ))}
          </View>
        )}
        
        {/* Bottom padding for cart button */}
        <View style={{ height: 100 }} />
      </ScrollView>
      
      {/* Cart Summary */}
      <CartSummary />
    </View>
  );
}
