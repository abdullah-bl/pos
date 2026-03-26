import { Tabs } from 'expo-router';
import { Home, List, Menu, Grid, Settings } from 'lucide-react-native';

export default function MerchantTabsLayout() {
    return (
        <Tabs screenOptions={{ headerShown: false }}>
            <Tabs.Screen
                name="index"
                options={{
                    title: 'Dashboard',
                    tabBarIcon: ({ color, size }) => <Home color={color} size={size} />
                }}
            />
            <Tabs.Screen
                name="orders"
                options={{
                    title: 'Orders',
                    tabBarIcon: ({ color, size }) => <List color={color} size={size} />
                }}
            />
            <Tabs.Screen
                name="products"
                options={{
                    title: 'Menu',
                    tabBarIcon: ({ color, size }) => <Menu color={color} size={size} />
                }}
            />
            <Tabs.Screen
                name="tables"
                options={{
                    title: 'Tables',
                    tabBarIcon: ({ color, size }) => <Grid color={color} size={size} />
                }}
            />
            <Tabs.Screen
                name="settings"
                options={{
                    title: 'Settings',
                    tabBarIcon: ({ color, size }) => <Settings color={color} size={size} />
                }}
            />
        </Tabs>
    );
}
