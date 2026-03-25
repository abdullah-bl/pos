import { View, Text, FlatList, TouchableOpacity, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ShoppingCart } from 'lucide-react-native';

const { width } = Dimensions.get('window');
const CARD_SIZE = (width - 48) / 2;

export default function KioskScreen() {
    // TODO: Load products from Convex
    const categories = [
        { id: '1', name: 'Burgers' },
        { id: '2', name: 'Drinks' },
        { id: '3', name: 'Sides' },
    ];

    const products = [
        { id: '1', name: 'Classic Burger', price: 2500, category: '1' },
        { id: '2', name: 'Cheese Burger', price: 2800, category: '1' },
        { id: '3', name: 'Cola', price: 500, category: '2' },
        { id: '4', name: 'Fries', price: 800, category: '3' },
    ];

    const cart = { items: 0, total: 0 };

    return (
        <SafeAreaView className="flex-1 bg-white">
            {/* Header */}
            <View className="flex-row items-center justify-between px-6 py-4 border-b border-gray-200">
                <Text className="text-2xl font-bold">Order Here</Text>
                <TouchableOpacity className="flex-row items-center bg-blue-500 px-6 py-3 rounded-full">
                    <ShoppingCart size={24} color="white" />
                    <Text className="text-white ml-2 font-semibold text-lg">
                        {cart.items} | ${(cart.total / 100).toFixed(2)}
                    </Text>
                </TouchableOpacity>
            </View>

            {/* Categories */}
            <FlatList
                horizontal
                data={categories}
                keyExtractor={(item) => item.id}
                contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 12 }}
                showsHorizontalScrollIndicator={false}
                renderItem={({ item }) => (
                    <TouchableOpacity 
                        className="bg-gray-100 px-6 py-3 rounded-full mr-3"
                    >
                        <Text className="font-medium text-lg">{item.name}</Text>
                    </TouchableOpacity>
                )}
            />

            {/* Products Grid */}
            <FlatList
                data={products}
                keyExtractor={(item) => item.id}
                numColumns={2}
                contentContainerStyle={{ padding: 16 }}
                columnWrapperStyle={{ justifyContent: 'space-between' }}
                renderItem={({ item }) => (
                    <TouchableOpacity 
                        className="bg-gray-50 rounded-2xl p-4 mb-4"
                        style={{ width: CARD_SIZE }}
                    >
                        <View className="bg-gray-200 rounded-xl h-32 mb-3 items-center justify-center">
                            <Text className="text-gray-400">Image</Text>
                        </View>
                        <Text className="font-semibold text-lg">{item.name}</Text>
                        <Text className="text-green-600 font-bold mt-1">
                            ${(item.price / 100).toFixed(2)}
                        </Text>
                    </TouchableOpacity>
                )}
            />
        </SafeAreaView>
    );
}
