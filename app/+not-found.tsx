import { Link, Stack } from 'expo-router';
import * as React from 'react';
import { Text, View } from 'react-native';

export default function NotFoundScreen() {
  return (
    <>
      <Stack.Screen options={{ title: 'Oops!' }} />
      <View className="flex-1 items-center justify-center p-4 bg-white">
        <Text className="text-2xl font-bold text-black">This screen doesn't exist.</Text>
        <Link href="/" className="mt-4">
          <Text className="text-blue-600">Go to home screen!</Text>
        </Link>
      </View>
    </>
  );
}

