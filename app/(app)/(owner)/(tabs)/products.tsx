import { Stack } from 'expo-router/stack';
import { ScrollView, Text, View, TouchableOpacity, FlatList, ActivityIndicator, Alert, TextInput } from 'react-native';
import { useQuery, useMutation } from 'convex/react';
import { api } from '@/convex/_generated/api';
import { useState } from 'react';
import { Plus, Package, Edit2, Trash2, Search } from 'lucide-react-native';

export default function ProductsScreen() {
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
        branch ? { branchId: branch._id } : 'skip'
    );
    
    const products = selectedCategory
        ? allProducts?.filter(p => p.categoryId === selectedCategory)
        : allProducts;
    
    const filteredProducts = searchQuery
        ? products?.filter(p => 
            p.name.toLowerCase().includes(searchQuery.toLowerCase())
          )
        : products;
    
    const [showAddModal, setShowAddModal] = useState(false);
    const [editingProduct, setEditingProduct] = useState<any>(null);
    
    const deleteProduct = useMutation(api.products.deleteProduct);
    
    const handleDelete = (productId: string, productName: string) => {
        Alert.alert(
            'Delete Product',
            `Are you sure you want to delete "${productName}"?`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await deleteProduct({ id: productId as any });
                        } catch (error: any) {
                            Alert.alert('Error', error.message);
                        }
                    },
                },
            ]
        );
    };

    if (!branch) {
        return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                <ActivityIndicator size="large" />
            </View>
        );
    }

    return (
        <>
            <Stack.Screen
                options={{
                    title: 'Products',
                    headerRight: () => (
                        <TouchableOpacity
                            onPress={() => setShowAddModal(true)}
                            style={{ padding: 8 }}
                        >
                            <Plus size={24} color="#3B82F6" />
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
                        <TextInput
                            style={{ flex: 1, marginLeft: 8, fontSize: 16 }}
                            placeholder="Search products..."
                            value={searchQuery}
                            onChangeText={setSearchQuery}
                        />
                    </View>
                </View>
                
                {/* Categories */}
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    style={{ backgroundColor: 'white', paddingBottom: 12 }}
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
                            All ({allProducts?.length || 0})
                        </Text>
                    </TouchableOpacity>
                    
                    {categories?.map((category) => {
                        const count = allProducts?.filter(p => p.categoryId === category._id).length || 0;
                        return (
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
                                    {category.name} ({count})
                                </Text>
                            </TouchableOpacity>
                        );
                    })}
                </ScrollView>
                
                {/* Products Grid */}
                <FlatList
                    data={filteredProducts}
                    keyExtractor={(item) => item._id}
                    numColumns={2}
                    contentContainerStyle={{ padding: 16 }}
                    columnWrapperStyle={{ gap: 12 }}
                    ListEmptyComponent={
                        <View style={{ flex: 1, alignItems: 'center', paddingTop: 48 }}>
                            <Package size={48} color="#9CA3AF" />
                            <Text style={{ color: '#6B7280', marginTop: 12 }}>
                                {searchQuery ? 'No products found' : 'No products yet'}
                            </Text>
                            <TouchableOpacity
                                style={{
                                    backgroundColor: '#3B82F6',
                                    paddingHorizontal: 24,
                                    paddingVertical: 12,
                                    borderRadius: 8,
                                    marginTop: 16,
                                }}
                                onPress={() => setShowAddModal(true)}
                            >
                                <Text style={{ color: 'white', fontWeight: '600' }}>
                                    Add First Product
                                </Text>
                            </TouchableOpacity>
                        </View>
                    }
                    renderItem={({ item }) => (
                        <View style={{
                            flex: 1,
                            backgroundColor: 'white',
                            borderRadius: 12,
                            padding: 12,
                            marginBottom: 12,
                        }}>
                            {/* Image placeholder */}
                            <View style={{
                                backgroundColor: '#F3F4F6',
                                borderRadius: 8,
                                height: 80,
                                marginBottom: 8,
                                alignItems: 'center',
                                justifyContent: 'center',
                            }}>
                                {item.image ? (
                                    <Text>Image</Text>
                                ) : (
                                    <Package size={32} color="#D1D5DB" />
                                )}
                            </View>
                            
                            <Text style={{ fontWeight: '600', fontSize: 14 }} numberOfLines={1}>
                                {item.name}
                            </Text>
                            
                            <Text style={{ color: '#10B981', fontWeight: '700', marginTop: 4 }}>
                                {org?.currency} {(item.price / 100).toFixed(2)}
                            </Text>
                            
                            {!item.isAvailable && (
                                <Text style={{ color: '#EF4444', fontSize: 12, marginTop: 4 }}>
                                    Unavailable
                                </Text>
                            )}
                            
                            {/* Actions */}
                            <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
                                <TouchableOpacity
                                    style={{
                                        flex: 1,
                                        padding: 8,
                                        backgroundColor: '#F3F4F6',
                                        borderRadius: 6,
                                    }}
                                    onPress={() => setEditingProduct(item)}
                                >
                                    <Text style={{ textAlign: 'center', fontSize: 12 }}>Edit</Text>
                                </TouchableOpacity>
                                <TouchableOpacity
                                    style={{
                                        padding: 8,
                                        backgroundColor: '#FEE2E2',
                                        borderRadius: 6,
                                    }}
                                    onPress={() => handleDelete(item._id, item.name)}
                                >
                                    <Trash2 size={14} color="#EF4444" />
                                </TouchableOpacity>
                            </View>
                        </View>
                    )}
                />
            </View>
            
            {/* Add/Edit Modal */}
            {(showAddModal || editingProduct) && (
                <ProductModal
                    branch={branch}
                    categories={categories}
                    product={editingProduct}
                    onClose={() => {
                        setShowAddModal(false);
                        setEditingProduct(null);
                    }}
                />
            )}
        </>
    );
}

// Product Modal Component
function ProductModal({ branch, categories, product, onClose }: any) {
    const [name, setName] = useState(product?.name || '');
    const [price, setPrice] = useState(product ? (product.price / 100).toString() : '');
    const [categoryId, setCategoryId] = useState(product?.categoryId || null);
    const [isAvailable, setIsAvailable] = useState(product?.isAvailable ?? true);
    const [loading, setLoading] = useState(false);
    
    const createProduct = useMutation(api.products.createProduct);
    const updateProduct = useMutation(api.products.updateProduct);
    
    const handleSave = async () => {
        if (!name || !price) {
            Alert.alert('Error', 'Name and price are required');
            return;
        }
        
        setLoading(true);
        
        try {
            const priceInCents = Math.round(parseFloat(price) * 100);
            
            if (product) {
                // Update
                await updateProduct({
                    id: product._id,
                    name,
                    price: priceInCents,
                    categoryId,
                    isAvailable,
                });
            } else {
                // Create
                await createProduct({
                    branchId: branch._id,
                    categoryId,
                    name,
                    price: priceInCents,
                    trackStock: false,
                });
            }
            
            onClose();
        } catch (error: any) {
            Alert.alert('Error', error.message);
        } finally {
            setLoading(false);
        }
    };
    
    return (
        <View style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.5)',
            justifyContent: 'center',
            padding: 24,
        }}>
            <View style={{
                backgroundColor: 'white',
                borderRadius: 16,
                padding: 24,
            }}>
                <Text style={{ fontSize: 20, fontWeight: '700', marginBottom: 16 }}>
                    {product ? 'Edit Product' : 'Add Product'}
                </Text>
                
                <Text style={{ color: '#6B7280', marginBottom: 4 }}>Name *</Text>
                <TextInput
                    style={{
                        borderWidth: 1,
                        borderColor: '#E5E7EB',
                        borderRadius: 8,
                        padding: 12,
                        marginBottom: 16,
                    }}
                    value={name}
                    onChangeText={setName}
                    placeholder="e.g., Burger"
                />
                
                <Text style={{ color: '#6B7280', marginBottom: 4 }}>Price *</Text>
                <TextInput
                    style={{
                        borderWidth: 1,
                        borderColor: '#E5E7EB',
                        borderRadius: 8,
                        padding: 12,
                        marginBottom: 16,
                    }}
                    value={price}
                    onChangeText={setPrice}
                    keyboardType="decimal-pad"
                    placeholder="0.00"
                />
                
                <Text style={{ color: '#6B7280', marginBottom: 4 }}>Category</Text>
                <ScrollView horizontal style={{ marginBottom: 16 }}>
                    <TouchableOpacity
                        style={{
                            paddingHorizontal: 12,
                            paddingVertical: 8,
                            backgroundColor: !categoryId ? '#3B82F6' : '#F3F4F6',
                            borderRadius: 8,
                            marginRight: 8,
                        }}
                        onPress={() => setCategoryId(null)}
                    >
                        <Text style={{ color: !categoryId ? 'white' : '#374151' }}>None</Text>
                    </TouchableOpacity>
                    {categories?.map((cat: any) => (
                        <TouchableOpacity
                            key={cat._id}
                            style={{
                                paddingHorizontal: 12,
                                paddingVertical: 8,
                                backgroundColor: categoryId === cat._id ? '#3B82F6' : '#F3F4F6',
                                borderRadius: 8,
                                marginRight: 8,
                            }}
                            onPress={() => setCategoryId(cat._id)}
                        >
                            <Text style={{ color: categoryId === cat._id ? 'white' : '#374151' }}>
                                {cat.name}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </ScrollView>
                
                <TouchableOpacity
                    style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: 12,
                        backgroundColor: '#F3F4F6',
                        borderRadius: 8,
                        marginBottom: 24,
                    }}
                    onPress={() => setIsAvailable(!isAvailable)}
                >
                    <Text>Available for sale</Text>
                    <View style={{
                        width: 48,
                        height: 28,
                        borderRadius: 14,
                        backgroundColor: isAvailable ? '#10B981' : '#D1D5DB',
                        padding: 2,
                    }}>
                        <View style={{
                            width: 24,
                            height: 24,
                            borderRadius: 12,
                            backgroundColor: 'white',
                            transform: [{ translateX: isAvailable ? 20 : 0 }],
                        }} />
                    </View>
                </TouchableOpacity>
                
                <View style={{ flexDirection: 'row', gap: 12 }}>
                    <TouchableOpacity
                        style={{
                            flex: 1,
                            padding: 12,
                            backgroundColor: '#F3F4F6',
                            borderRadius: 8,
                        }}
                        onPress={onClose}
                    >
                        <Text style={{ textAlign: 'center', fontWeight: '600' }}>Cancel</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={{
                            flex: 1,
                            padding: 12,
                            backgroundColor: '#3B82F6',
                            borderRadius: 8,
                        }}
                        onPress={handleSave}
                        disabled={loading}
                    >
                        {loading ? (
                            <ActivityIndicator color="white" />
                        ) : (
                            <Text style={{ color: 'white', textAlign: 'center', fontWeight: '600' }}>
                                {product ? 'Update' : 'Add'}
                            </Text>
                        )}
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );
}
