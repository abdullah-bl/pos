import { api } from "@/convex/_generated/api";
import { useQuery } from "convex/react";
import { useRouter, useLocalSearchParams } from "expo-router";
import { useEffect } from "react";
import { View, Text, ActivityIndicator } from "react-native";

// Web landing page that handles QR code redirects
export default function OrderLandingPage() {
  const router = useRouter();
  const params = useLocalSearchParams();
  
  // Support both /order?qr=xxx and /order/table-slug formats
  const qrCode = params.qr as string;
  const tableSlug = params.table as string;
  
  useEffect(() => {
    if (qrCode) {
      // Redirect to order page with QR code
      router.replace({ pathname: "/(order)/[...slug]", params: { slug: [qrCode] } });
    } else if (tableSlug) {
      // Look up table by slug and redirect
      router.replace({ pathname: "/(order)/[...slug]", params: { slug: [tableSlug] } });
    }
  }, [qrCode, tableSlug, router]);
  
  return (
    <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
      <ActivityIndicator size="large" />
      <Text style={{ marginTop: 16 }}>Loading your table...</Text>
    </View>
  );
}
