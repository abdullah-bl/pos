import { api } from "@/convex/_generated/api";
import { useMutation } from "convex/react";
import { Stack, useRouter } from "expo-router";
import { useState } from "react";
import { 
  ScrollView, 
  View, 
  Text, 
  TextInput, 
  Pressable, 
  Alert,
  Switch 
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function RestaurantSetup() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  
  // Restaurant details
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [cuisine, setCuisine] = useState("");
  const [currency, setCurrency] = useState("USD");
  const [taxRate, setTaxRate] = useState("10");
  
  // Features
  const [enableQR, setEnableQR] = useState(true);
  const [enableWalkIn, setEnableWalkIn] = useState(true);
  const [enableDriveThrough, setEnableDriveThrough] = useState(false);
  
  const createRestaurant = useMutation(api.restaurant.create);
  
  const handleCreate = async () => {
    if (!name || !location) {
      Alert.alert("Error", "Please fill in all required fields");
      return;
    }
    
    setLoading(true);
    try {
      await createRestaurant({
        name,
        category: cuisine || "Restaurant",
        location,
        description,
      });
      
      Alert.alert(
        "Success!",
        "Your restaurant has been created. You can now add tables and menu items.",
        [{ text: "Continue", onPress: () => router.replace("/(app)/(merchant)/(tabs)") }]
      );
    } catch (error) {
      Alert.alert("Error", "Failed to create restaurant. Please try again.");
    } finally {
      setLoading(false);
    }
  };
  
  const renderStep1 = () => (
    <View>
      <Text style={{ fontSize: 24, fontWeight: "700", marginBottom: 8 }}>
        Restaurant Details
      </Text>
      <Text style={{ fontSize: 16, color: "#666", marginBottom: 24 }}>
        Let's start with the basics about your restaurant
      </Text>
      
      <Text style={{ fontSize: 14, fontWeight: "600", marginBottom: 8 }}>
        Restaurant Name *
      </Text>
      <TextInput
        value={name}
        onChangeText={setName}
        placeholder="e.g., Tony's Pizzeria"
        style={{
          backgroundColor: "#f2f2f7",
          padding: 16,
          borderRadius: 12,
          fontSize: 16,
          marginBottom: 16,
        }}
      />
      
      <Text style={{ fontSize: 14, fontWeight: "600", marginBottom: 8 }}>
        Description
      </Text>
      <TextInput
        value={description}
        onChangeText={setDescription}
        placeholder="Brief description of your restaurant"
        multiline
        numberOfLines={3}
        style={{
          backgroundColor: "#f2f2f7",
          padding: 16,
          borderRadius: 12,
          fontSize: 16,
          marginBottom: 16,
          height: 80,
        }}
      />
      
      <Text style={{ fontSize: 14, fontWeight: "600", marginBottom: 8 }}>
        Location *
      </Text>
      <TextInput
        value={location}
        onChangeText={setLocation}
        placeholder="Full address"
        style={{
          backgroundColor: "#f2f2f7",
          padding: 16,
          borderRadius: 12,
          fontSize: 16,
          marginBottom: 16,
        }}
      />
      
      <Text style={{ fontSize: 14, fontWeight: "600", marginBottom: 8 }}>
        Cuisine Type
      </Text>
      <TextInput
        value={cuisine}
        onChangeText={setCuisine}
        placeholder="e.g., Italian, Mexican, Asian"
        style={{
          backgroundColor: "#f2f2f7",
          padding: 16,
          borderRadius: 12,
          fontSize: 16,
          marginBottom: 24,
        }}
      />
      
      <Pressable
        onPress={() => setStep(2)}
        disabled={!name || !location}
        style={{
          backgroundColor: name && location ? "#007AFF" : "#ccc",
          padding: 16,
          borderRadius: 12,
          alignItems: "center",
        }}
      >
        <Text style={{ color: "#fff", fontSize: 18, fontWeight: "600" }}>
          Continue
        </Text>
      </Pressable>
    </View>
  );
  
  const renderStep2 = () => (
    <View>
      <Text style={{ fontSize: 24, fontWeight: "700", marginBottom: 8 }}>
        Settings
      </Text>
      <Text style={{ fontSize: 16, color: "#666", marginBottom: 24 }}>
        Configure how your restaurant operates
      </Text>
      
      <Text style={{ fontSize: 14, fontWeight: "600", marginBottom: 8 }}>
        Currency
      </Text>
      <TextInput
        value={currency}
        onChangeText={setCurrency}
        placeholder="USD"
        style={{
          backgroundColor: "#f2f2f7",
          padding: 16,
          borderRadius: 12,
          fontSize: 16,
          marginBottom: 16,
        }}
      />
      
      <Text style={{ fontSize: 14, fontWeight: "600", marginBottom: 8 }}>
        Tax Rate (%)
      </Text>
      <TextInput
        value={taxRate}
        onChangeText={setTaxRate}
        placeholder="10"
        keyboardType="numeric"
        style={{
          backgroundColor: "#f2f2f7",
          padding: 16,
          borderRadius: 12,
          fontSize: 16,
          marginBottom: 24,
        }}
      />
      
      <Text style={{ fontSize: 18, fontWeight: "600", marginBottom: 16 }}>
        Ordering Options
      </Text>
      
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <View>
          <Text style={{ fontSize: 16, fontWeight: "500" }}>QR Code Ordering</Text>
          <Text style={{ fontSize: 12, color: "#666" }}>Customers scan table QR codes</Text>
        </View>
        <Switch value={enableQR} onValueChange={setEnableQR} />
      </View>
      
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <View>
          <Text style={{ fontSize: 16, fontWeight: "500" }}>Walk-in Orders</Text>
          <Text style={{ fontSize: 12, color: "#666" }}>Accept orders at counter</Text>
        </View>
        <Switch value={enableWalkIn} onValueChange={setEnableWalkIn} />
      </View>
      
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <View>
          <Text style={{ fontSize: 16, fontWeight: "500" }}>Drive-through</Text>
          <Text style={{ fontSize: 12, color: "#666" }}>Accept drive-through orders</Text>
        </View>
        <Switch value={enableDriveThrough} onValueChange={setEnableDriveThrough} />
      </View>
      
      <View style={{ flexDirection: "row", gap: 12 }}>
        <Pressable
          onPress={() => setStep(1)}
          style={{
            backgroundColor: "#f2f2f7",
            padding: 16,
            borderRadius: 12,
            alignItems: "center",
            flex: 1,
          }}
        >
          <Text style={{ color: "#333", fontSize: 18, fontWeight: "600" }}>
            Back
          </Text>
        </Pressable>
        
        <Pressable
          onPress={handleCreate}
          disabled={loading}
          style={{
            backgroundColor: "#007AFF",
            padding: 16,
            borderRadius: 12,
            alignItems: "center",
            flex: 2,
          }}
        >
          <Text style={{ color: "#fff", fontSize: 18, fontWeight: "600" }}>
            {loading ? "Creating..." : "Create Restaurant"}
          </Text>
        </Pressable>
      </View>
    </View>
  );
  
  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <ScrollView 
        style={{ flex: 1, backgroundColor: "#fff" }}
        contentContainerStyle={{ padding: 24, paddingTop: insets.top + 24 }}
      >
        {/* Progress indicator */}
        <View style={{ flexDirection: "row", marginBottom: 32 }}>
          <View style={{ flex: 1, height: 4, backgroundColor: "#007AFF", borderRadius: 2 }} />
          <View style={{ flex: 1, height: 4, backgroundColor: step >= 2 ? "#007AFF" : "#e0e0e0", borderRadius: 2, marginLeft: 8 }} />
        </View>
        
        {step === 1 ? renderStep1() : renderStep2()}
      </ScrollView>
    </>
  );
}
