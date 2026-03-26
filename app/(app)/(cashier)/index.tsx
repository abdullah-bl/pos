import { api } from '@/convex/_generated/api';
import { useCartStore } from '@/stores/cart-store';
import { useQuery } from 'convex/react';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    FlatList,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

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

    const { items: cartItems, branchId: cartBranchId, addItem, getTotal, getItemCount, setBranch } = useCartStore();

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
            <View style={styles.loading}>
                <ActivityIndicator size="large" />
            </View>
        );
    }

    return (
        <View style={styles.container}>
            {/* Search bar */}
            <View style={styles.searchContainer}>
                <TextInput
                    style={styles.searchInput}
                    placeholder="Search products..."
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                    clearButtonMode="while-editing"
                />
            </View>

            <View style={styles.body}>
                {/* Category sidebar */}
                <ScrollView style={styles.sidebar} showsVerticalScrollIndicator={false}>
                    <TouchableOpacity
                        style={[styles.categoryBtn, !selectedCategory && styles.categoryBtnActive]}
                        onPress={() => setSelectedCategory(null)}
                    >
                        <Text style={[styles.categoryText, !selectedCategory && styles.categoryTextActive]}>
                            All
                        </Text>
                    </TouchableOpacity>

                    {categories?.map(cat => (
                        <TouchableOpacity
                            key={cat._id}
                            style={[styles.categoryBtn, selectedCategory === cat._id && styles.categoryBtnActive]}
                            onPress={() => setSelectedCategory(cat._id)}
                        >
                            <Text style={[styles.categoryText, selectedCategory === cat._id && styles.categoryTextActive]}>
                                {cat.name}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </ScrollView>

                {/* Product grid */}
                <FlatList
                    data={searchedProducts}
                    keyExtractor={item => item._id}
                    numColumns={2}
                    columnWrapperStyle={styles.productRow}
                    contentContainerStyle={styles.productList}
                    ListEmptyComponent={
                        <View style={styles.empty}>
                            <Text style={styles.emptyText}>No products found</Text>
                        </View>
                    }
                    renderItem={({ item }) => (
                        <TouchableOpacity
                            style={styles.productCard}
                            onPress={() =>
                                addItem({
                                    productId: item._id,
                                    name: item.name,
                                    price: item.price,
                                    quantity: 1,
                                })
                            }
                        >
                            <Text style={styles.productName} numberOfLines={2}>{item.name}</Text>
                            <Text style={styles.productPrice}>
                                {org?.currency} {(item.price / 100).toFixed(2)}
                            </Text>
                        </TouchableOpacity>
                    )}
                />
            </View>

            {/* Cart summary bar */}
            {cartCount > 0 && (
                <TouchableOpacity style={styles.cartBar} onPress={() => router.push('./cart')}>
                    <View style={styles.cartBadge}>
                        <Text style={styles.cartBadgeText}>{cartCount}</Text>
                    </View>
                    <Text style={styles.cartBarText}>View Cart</Text>
                    <Text style={styles.cartBarTotal}>
                        {org?.currency} {(cartGrandTotal / 100).toFixed(2)}
                        {org?.taxEnabled ? ' (incl. tax)' : ''}
                    </Text>
                </TouchableOpacity>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    loading: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    container: { flex: 1, backgroundColor: '#F3F4F6' },
    searchContainer: {
        backgroundColor: 'white',
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderBottomWidth: 1,
        borderBottomColor: '#E5E7EB',
    },
    searchInput: {
        backgroundColor: '#F9FAFB',
        borderRadius: 10,
        paddingHorizontal: 14,
        paddingVertical: 10,
        fontSize: 15,
        borderWidth: 1,
        borderColor: '#E5E7EB',
    },
    body: { flex: 1, flexDirection: 'row' },
    sidebar: {
        width: 96,
        backgroundColor: 'white',
        borderRightWidth: 1,
        borderRightColor: '#E5E7EB',
        paddingTop: 8,
    },
    categoryBtn: {
        paddingVertical: 12,
        paddingHorizontal: 8,
        marginHorizontal: 6,
        marginBottom: 4,
        borderRadius: 8,
        alignItems: 'center',
    },
    categoryBtnActive: { backgroundColor: '#3B82F6' },
    categoryText: { fontSize: 12, color: '#6B7280', textAlign: 'center', fontWeight: '500' },
    categoryTextActive: { color: 'white', fontWeight: '700' },
    productList: { padding: 12, paddingBottom: 80 },
    productRow: { gap: 10, marginBottom: 10 },
    productCard: {
        flex: 1,
        backgroundColor: 'white',
        borderRadius: 12,
        padding: 14,
        justifyContent: 'space-between',
        minHeight: 90,
        shadowColor: '#000',
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    productName: { fontSize: 14, fontWeight: '600', color: '#111827', marginBottom: 8 },
    productPrice: { fontSize: 16, fontWeight: '700', color: '#3B82F6' },
    empty: { flex: 1, alignItems: 'center', paddingTop: 48 },
    emptyText: { color: '#9CA3AF', fontSize: 15 },
    cartBar: {
        position: 'absolute',
        bottom: 16,
        left: 16,
        right: 16,
        backgroundColor: '#10B981',
        borderRadius: 14,
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 14,
        shadowColor: '#10B981',
        shadowOpacity: 0.4,
        shadowRadius: 8,
        elevation: 6,
    },
    cartBadge: {
        backgroundColor: 'white',
        borderRadius: 12,
        width: 24,
        height: 24,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 10,
    },
    cartBadgeText: { fontSize: 12, fontWeight: '700', color: '#10B981' },
    cartBarText: { flex: 1, color: 'white', fontWeight: '700', fontSize: 16 },
    cartBarTotal: { color: 'white', fontWeight: '600', fontSize: 14 },
});

