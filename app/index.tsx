import { useConvexAuth } from "convex/react";
import { Redirect } from 'expo-router';
import { ActivityIndicator, View } from "react-native";


export default function Index() {
  const { isAuthenticated, isLoading } = useConvexAuth();

  if (isLoading) {
    return (
      <View className='flex-1 items-center justify-center bg-white dark:bg-black'>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (!isAuthenticated) {
    return <Redirect href="/(auth)" />;
  }

  // Default to customer flow
  return <Redirect href="/(app)" />;
}
