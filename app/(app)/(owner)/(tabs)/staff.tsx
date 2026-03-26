import { Stack } from 'expo-router/stack';
import { ScrollView, Text, View, TouchableOpacity, TextInput, Alert } from 'react-native';
import { useQuery, useMutation } from 'convex/react';
import { api } from '@/convex/_generated/api';
import { Id } from '@/convex/_generated/dataModel';
import { useState } from 'react';
import { Plus, Trash2, Edit2, User } from 'lucide-react-native';

export default function StaffManagementScreen() {
    const user = useQuery(api.user.current);
    const organizations = useQuery(api.organizations.list, user ? {} : 'skip');
    const org = organizations?.[0];
    const branches = useQuery(api.branches.list, org ? { organizationId: org._id } : 'skip');
    
    const [selectedBranch, setSelectedBranch] = useState<string | null>(null);
    const staff = useQuery(
        api.staff.listByBranch,
        selectedBranch ? { branchId: selectedBranch as Id<"branches"> } : 'skip'
    );

    const [showAddModal, setShowAddModal] = useState(false);
    const [newStaffName, setNewStaffName] = useState('');
    const [newStaffPin, setNewStaffPin] = useState('');
    const [newStaffRole, setNewStaffRole] = useState<'cashier' | 'kitchen'>('cashier');

    const createStaff = useMutation(api.staff.create);
    const deactivateStaff = useMutation(api.staff.deactivate);

    const handleAddStaff = async () => {
        if (!newStaffName || !newStaffPin || !selectedBranch || !org) {
            Alert.alert('Error', 'Please fill all fields');
            return;
        }

        if (newStaffPin.length < 4) {
            Alert.alert('Error', 'PIN must be at least 4 digits');
            return;
        }

        try {
            await createStaff({
                organizationId: org._id as Id<"organizations">,
                branchId: selectedBranch as Id<"branches">,
                name: newStaffName,
                pin: newStaffPin,
                role: newStaffRole,
            });

            setShowAddModal(false);
            setNewStaffName('');
            setNewStaffPin('');
            setNewStaffRole('cashier');
            
            Alert.alert('Success', 'Staff member added successfully');
        } catch (error: any) {
            Alert.alert('Error', error.message || 'Failed to add staff');
        }
    };

    const handleRemoveStaff = async (staffId: string, staffName: string) => {
        Alert.alert(
            'Remove Staff',
            `Are you sure you want to remove ${staffName}?`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Remove',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await deactivateStaff({ id: staffId as any });
                            Alert.alert('Success', 'Staff member removed');
                        } catch (error: any) {
                            Alert.alert('Error', error.message);
                        }
                    },
                },
            ]
        );
    };

    return (
        <>
            <Stack.Screen
                options={{
                    title: 'Staff Management',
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

            <ScrollView
                contentInsetAdjustmentBehavior="automatic"
                className="flex-1 bg-gray-50"
                contentContainerStyle={{ padding: 16 }}
            >
                {/* Branch Selection */}
                <Text className="text-lg font-semibold mb-3">Select Branch</Text>
                {branches?.map((branch) => (
                    <TouchableOpacity
                        key={branch._id}
                        style={{
                            padding: 16,
                            backgroundColor: selectedBranch === branch._id ? '#3B82F6' : 'white',
                            borderRadius: 12,
                            marginBottom: 8,
                        }}
                        onPress={() => setSelectedBranch(branch._id)}
                    >
                        <Text style={{
                            color: selectedBranch === branch._id ? 'white' : '#374151',
                            fontWeight: '600',
                        }}>
                            {branch.name}
                        </Text>
                    </TouchableOpacity>
                ))}

                {/* Staff List */}
                {selectedBranch && (
                    <>
                        <Text className="text-lg font-semibold mb-3 mt-6">
                            Staff ({staff?.length || 0})
                        </Text>

                        {staff?.map((member) => (
                            <View
                                key={member._id}
                                style={{
                                    backgroundColor: 'white',
                                    borderRadius: 12,
                                    padding: 16,
                                    marginBottom: 8,
                                    flexDirection: 'row',
                                    alignItems: 'center',
                                }}
                            >
                                <View style={{
                                    width: 40,
                                    height: 40,
                                    borderRadius: 20,
                                    backgroundColor: member.role === 'cashier' ? '#DBEAFE' : '#D1FAE5',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                }}>
                                    <User size={20} color={member.role === 'cashier' ? '#3B82F6' : '#10B981'} />
                                </View>

                                <View style={{ flex: 1, marginLeft: 12 }}>
                                    <Text style={{ fontWeight: '600', fontSize: 16 }}>
                                        {member.name}
                                    </Text>
                                    <Text style={{ color: '#6B7280', textTransform: 'capitalize' }}>
                                        {member.role}
                                    </Text>
                                </View>

                                <TouchableOpacity
                                    onPress={() => handleRemoveStaff(member._id, member.name)}
                                    style={{ padding: 8 }}
                                >
                                    <Trash2 size={20} color="#EF4444" />
                                </TouchableOpacity>
                            </View>
                        ))}

                        {staff?.length === 0 && (
                            <View style={{
                                backgroundColor: 'white',
                                borderRadius: 12,
                                padding: 32,
                                alignItems: 'center',
                            }}>
                                <User size={48} color="#9CA3AF" />
                                <Text style={{ color: '#6B7280', marginTop: 12 }}>
                                    No staff members yet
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
                                        Add First Staff
                                    </Text>
                                </TouchableOpacity>
                            </View>
                        )}
                    </>
                )}
            </ScrollView>

            {/* Add Staff Modal */}
            {showAddModal && (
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
                            Add Staff Member
                        </Text>

                        {/* Name */}
                        <Text style={{ color: '#6B7280', marginBottom: 4 }}>Name</Text>
                        <TextInput
                            style={{
                                borderWidth: 1,
                                borderColor: '#E5E7EB',
                                borderRadius: 8,
                                padding: 12,
                                marginBottom: 16,
                            }}
                            placeholder="e.g., Ahmad"
                            value={newStaffName}
                            onChangeText={setNewStaffName}
                        />

                        {/* PIN */}
                        <Text style={{ color: '#6B7280', marginBottom: 4 }}>PIN Code</Text>
                        <TextInput
                            style={{
                                borderWidth: 1,
                                borderColor: '#E5E7EB',
                                borderRadius: 8,
                                padding: 12,
                                marginBottom: 16,
                            }}
                            placeholder="e.g., 1234"
                            value={newStaffPin}
                            onChangeText={setNewStaffPin}
                            keyboardType="number-pad"
                            maxLength={6}
                            secureTextEntry
                        />

                        {/* Role */}
                        <Text style={{ color: '#6B7280', marginBottom: 4 }}>Role</Text>
                        <View style={{ flexDirection: 'row', gap: 8, marginBottom: 24 }}>
                            {['cashier', 'kitchen'].map((role) => (
                                <TouchableOpacity
                                    key={role}
                                    style={{
                                        flex: 1,
                                        padding: 12,
                                        backgroundColor: newStaffRole === role ? '#3B82F6' : '#F3F4F6',
                                        borderRadius: 8,
                                    }}
                                    onPress={() => setNewStaffRole(role as any)}
                                >
                                    <Text style={{
                                        color: newStaffRole === role ? 'white' : '#374151',
                                        textAlign: 'center',
                                        textTransform: 'capitalize',
                                        fontWeight: '500',
                                    }}>
                                        {role}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>

                        {/* Buttons */}
                        <View style={{ flexDirection: 'row', gap: 12 }}>
                            <TouchableOpacity
                                style={{
                                    flex: 1,
                                    padding: 12,
                                    backgroundColor: '#F3F4F6',
                                    borderRadius: 8,
                                }}
                                onPress={() => setShowAddModal(false)}
                            >
                                <Text style={{ textAlign: 'center', fontWeight: '600' }}>
                                    Cancel
                                </Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={{
                                    flex: 1,
                                    padding: 12,
                                    backgroundColor: '#3B82F6',
                                    borderRadius: 8,
                                }}
                                onPress={handleAddStaff}
                            >
                                <Text style={{ color: 'white', textAlign: 'center', fontWeight: '600' }}>
                                    Add Staff
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            )}
        </>
    );
}
