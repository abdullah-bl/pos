import { Stack } from 'expo-router/stack';
import { api } from '@/convex/_generated/api';
import { useQuery } from 'convex/react';
import { View, Text, TouchableOpacity, ActivityIndicator, ScrollView } from 'react-native';
import { Store, Users, ShoppingBag, TrendingUp, Plus } from 'lucide-react-native';

export default function OwnerLayout() {
    return (
        <Stack
            screenOptions={{
                headerTransparent: true,
                headerShadowVisible: false,
                headerLargeTitle: true,
                headerBlurEffect: 'systemMaterial',
            }}
        >
            <Stack.Screen 
                name="index" 
                options={{ 
                    title: 'Dashboard',
                    headerLargeTitle: true,
                }} 
            />
            <Stack.Screen 
                name="branches" 
                options={{ 
                    title: 'Branches',
                    presentation: 'modal',
                }} 
            />
            <Stack.Screen 
                name="staff" 
                options={{ 
                    title: 'Staff',
                    presentation: 'modal',
                }} 
            />
            <Stack.Screen name="(tabs)" />
        </Stack>
    );
}
