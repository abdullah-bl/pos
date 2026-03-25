import { Stack } from 'expo-router/stack';
import { ScrollView, Text, View, TouchableOpacity, FlatList, ActivityIndicator } from 'react-native';
import { useQuery, useMutation } from 'convex/react';
import { api } from '@/convex/_generated/api';
import { useState, useEffect } from 'react';
import { useRouter } from 'expo-router';
import { ShoppingCart, Search, Plus, Minus, Trash2 } from 'lucide-react-native';
import { useCartStore } from '@/stores/cart-store';

export default function CashierScreen() {
    const router = useRouter();
    const user = useQuery(api.user.current);
    const organizations = useQuery(api.organizations.list, user ? {} : 'skip');
    const org = organizations?.[0];
    const branches = useQuery(api.branches.list, org ? { organizationId: org._id } : 'skip');
    const branch = branches?.[0];
    
    const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    
    const categories = useQuery(
        api.products.listCategories,
        branch ? { branchId: branch._id } : 'skip'
    );
    
    const allProducts = useQuery(
        api.products.listProducts,
        branch ? { branchId: branch._id, availableOnly: true } : 'skip'
    );
    
    const { items: cartItems, branchId: cartBranchId, organizationId: cartOrgId, addItem, getTotal, getItemCount, setBranch } = useCartStore();
    
    // Set branch in cart store
    useEffect(() => {
        if (branch && org && !cartBranchId) {
            setBranch(branch._id, org._id);
        }
    }, [branch, org, cartBranchId]);
    
    const filteredProducts = selectedCategory
        ? allProducts?.filter(p => p.categoryId === selectedCategory)
        : allProducts;
    
    const searchedProducts = searchQuery
        ? filteredProducts?.filter(p => 
            p.name.toLowerCase().includes(searchQuery.toLowerCase())
        )
        : filteredProducts;
    
    const cartTotal = getTotal();
    const cartTax = org?.taxEnabled ? Math.round(cartTotal * (org.taxRate / 100)) : 0;
    const cartGrandTotal = cartTotal + cartTax;
    const cartCount = getItemCount();

    if (!branch) {
        return (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
            <ActivityIndicator size="large" />
        </View>
    );
    
    return (
        <>
            <Stack.Screen
                options={{
                title: 'New Order',
                headerRight: () => (
                    <TouchableOpacity
                        onPress={() => router.push('/cashier/cart')}
                        style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                            backgroundColor: '#3B82F6',
                            paddingHorizontal: 16,
                            paddingVertical: 8,
                            borderRadius: 20,
                            gap: 8,
                        }}
                    >
                        <ShoppingCart size={20} color="white" />
                        <View style={{
                            backgroundColor: 'white',
                            borderRadius: 12,
                            paddingHorizontal: 8,
                            paddingVertical: 4,
                        }}>
                            <Text style={{ color: '#3B82F6', fontWeight: '600' }}>
                                {cartCount}
                            </Text>
                        </View>
                    </TouchableOpacity>
                ),
            }}
            />
            <View style={{ flex: 1, backgroundColor: '#F9FAFB' }}>
                {/* Search */}
                <View style={{ padding: 16, backgroundColor: 'white' }}>
                    <View style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        backgroundColor: '#F3F4F6',
                        borderRadius: 12,
                        paddingHorizontal: 16,
                        paddingVertical: 12,
                    }}>
                        <Search size={20} color="#9CA3AF" />
                        <input
                            style={{ flex: 1, marginLeft: 8, fontSize: 16, backgroundColor: 'transparent' }}
                            placeholder="Search products..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </View>
                </View>
                
                {/* Categories */}
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    style={{ backgroundColor: 'white', marginBottom: 16 }}
                    contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }}
                >
                    <TouchableOpacity
                        style={{
                            paddingHorizontal: 16,
                            paddingVertical: 8,
                            backgroundColor: selectedCategory === null ? '#3B82F6' : '#F3F4F6',
                            borderRadius: 20,
                        }}
                        onPress={() => setSelectedCategory(null)}
                    >
                        <Text style={{
                            color: selectedCategory === null ? 'white' : '#374151',
                            fontWeight: '500',
                        }}>
                            All
                        </Text>
                    </TouchableOpacity>
                    
                    {categories?.map((category) => (
                        <TouchableOpacity
                            key={category._id}
                            style={{
                                paddingHorizontal: 16,
                                paddingVertical: 8,
                                backgroundColor: selectedCategory === category._id ? '#3B82F6' : '#F3F4F6',
                                borderRadius: 20,
                            }}
                            onPress={() => setSelectedCategory(category._id)}
                        >
                            <Text style={{
                                color: selectedCategory === category._id ? 'white' : '#374151',
                                fontWeight: '500',
                            }}>
                                {category.name}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </ScrollView>
                
                {/* Products Grid */}
                <FlatList
                    data={searchedProducts}
                    keyExtractor={(item) => item._id}
                    numColumns={2}
                    contentContainerStyle={{ padding: 16 }}
                    columnWrapperStyle={{ gap: 12, paddingHorizontal: 4 }}
                    ListEmptyComponent={
                        <View style={{ flex: 1, alignItems: 'center', paddingVertical: 48 }}>
                            <Text style={{ color: '#6B7280' }}>No products found</Text>
                        </View>
                    }
                    renderItem={({ item }) => (
                        <TouchableOpacity
                            style={{
                                flex: 1,
                                backgroundColor: 'white',
                                borderRadius: 12,
                                padding: 12,
                                marginBottom: 12,
                            }}
                            onPress={() => {
                                addItem({
                                    productId: item._id,
                                    name: item.name,
                                    price: item.price,
                                    quantity: 1,
                                });
                            }}
                        >
                            <View style={{
                                backgroundColor: '#F3F4F6',
                                borderRadius: 8,
                                height: 64,
                                marginBottom: 8,
                                alignItems: 'center',
                                justifyContent: 'center',
                            }}>
                                <Text style={{ color: '#9CA3AF' }}>📷</Text>
                            </View>
                            
                            <Text style={{ fontWeight: '600', fontSize: 14 }} numberOfLines={1}>
                                {item.name}
                            </Text>
                            
                            <Text style={{ color: '#10B981', fontWeight: '700', marginTop: 4 }}>
                                {org?.currency} {(item.price / 100).toFixed(2)}
                            </Text>
                        </TouchableOpacity>
                    )}
                />
            </View>
        </>
    );
}
