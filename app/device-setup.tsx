import { Stack } from 'expo-router/stack';
import { useConvexAuth } from 'convex/react';
import { useQuery, useMutation } from 'convex/react';
import { api } from '@/convex/_generated/api';
import { Redirect, from 'expo-router';
import { View, Text, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDeviceConfig, setDeviceConfig } from '@/lib/device-auth';
import { Store, ArrowRight } from 'lucide-react-native';

export default function DeviceSetupScreen() {
    const { isAuthenticated, isLoading: authLoading } = useConvexAuth();
    const user = useQuery(api.user.current);
    const organizations = useQuery(api.organizations.list, isAuthenticated ? {} : 'skip');
    const branches = useQuery(api.branches.list, selectedOrg? { organizationId: selectedOrg._id } : 'skip');
    
    const [selectedOrg, setSelectedOrg] = useState<string | null>(null);
    const [selectedBranch, setSelectedBranch] = useState<string | null>(null);
    const [deviceName, setDeviceName] = useState('');
    const [deviceType, setDeviceType] = useState<'cashier' | 'kitchen' | 'display' | null>(null);
    const [requirePin, setRequirePin] = useState(true);
    const [saving, setSaving] = useState(false);

    const registerDevice = useMutation(api.devices.register);

    const handleRegister = async () => {
        if (!selectedOrg || !selectedBranch || !deviceName || !deviceType) {
            return;
        }

        setSaving(true);

        try {
            const result = await registerDevice({
                organizationId: selectedOrg,
                branchId: selectedBranch,
                name: deviceName,
                type: deviceType,
                requirePin,
            });

            // Save device config locally
            await setDeviceConfig({
                deviceId: result.deviceId,
                branchId: selectedBranch,
                type: deviceType,
                registered: true,
            });

            // Redirect to PIN screen
            router.replace('/device-pin');
        } catch (error) {
            console.error('Registration failed:', error);
            setSaving(false);
        }
    };

    if (authLoading || isLoading) {
        return (
            <View className="flex-1 items-center justify-center">
                <ActivityIndicator size="large" />
            </View>
        );
    }

    if (!isAuthenticated) {
        return <Redirect href="/(auth)" />;
    }

    const deviceTypes = [
        { id: 'cashier', label: 'Cashier', icon: '💳', description: 'Take orders & payments' },
        { id: 'kitchen', label: 'Kitchen', icon: '👨‍🍳', description: 'View & manage orders' },
        { id: 'display', label: 'Display', icon: '📺', description: 'Customer-facing screen' },
    ];

    return (
        <Stack
            screenOptions={{
                title: 'Setup Device',
                headerLeft: () => (
                    <TouchableOpacity onPress={() => router.back()}>
                        <ArrowLeft size={24} color="#374151" />
                    </TouchableOpacity>
                ),
            }}
        >
            <ScrollView 
                contentInsetAdjustmentBehavior="automatic"
                className="flex-1 bg-white"
                contentContainerStyle={{ padding: 24 }}
            >
                {/* Welcome */}
                <Text className="text-2xl font-bold mb-2">Register this device</Text>
                <Text className="text-gray-500 mb-8">
                    This device will be used by staff with a PIN code
                </Text>

                {/* Organization Selection */}
                <Text className="text-lg font-semibold mb-3">Select Organization</Text>
                {organizations?.map((org) => (
                    <TouchableOpacity
                        key={org._id}
                        style={{
                            padding: 16,
                            backgroundColor: selectedOrg === org._id ? '#3B82F6' : '#F3F4F6',
                            borderRadius: 12,
                            marginBottom: 8,
                        }}
                        onPress={() => {
                            setSelectedOrg(org._id);
                            setSelectedBranch(null);
                        }}
                    >
                        <Text style={{ 
                            color: selectedOrg === org._id ? 'white' : '#374151',
                            fontWeight: '600',
                        }}>
                            {org.name}
                        </Text>
                    </TouchableOpacity>
                ))}

                {/* Branch Selection */}
                {selectedOrg && (
                    <>
                        <Text className="text-lg font-semibold mb-3 mt-6">Select Branch</Text>
                        {branches?.map((branch) => (
                            <TouchableOpacity
                                key={branch._id}
                                style={{
                                    padding: 16,
                                    backgroundColor: selectedBranch === branch._id ? '#10B981' : '#F3F4F6',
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
                    </>
                )}

                {/* Device Name */}
                {selectedBranch && (
                    <>
                        <Text className="text-lg font-semibold mb-3">Device Name</Text>
                        <View style={{
                            borderWidth: 1,
                            borderColor: '#E5E7EB',
                            borderRadius: 12,
                            paddingHorizontal: 16,
                            paddingVertical: 12,
                        }}>
                            <Text
                                placeholder="e.g., Cashier iPad 1"
                                value={deviceName}
                                onChangeText={setDeviceName}
                                style={{ fontSize: 16 }}
                            />
                        </View>
                    </>
                )}

                {/* Device Type */}
                {deviceName && (
                    <>
                        <Text className="text-lg font-semibold mb-3">Device Type</Text>
                    </>
                )}

                {/* Require PIN */}
                {deviceType && (
                    <>
                        <Text className="text-lg font-semibold mb-3">Require PIN to access?</Text>
                    <View style={{ flexDirection: 'row', gap: 12, marginTop: 8 }}>
                        <TouchableOpacity
                            style={{
                                flex: 1,
                                padding: 16,
                                backgroundColor: requirePin ? '#3B82F6' : '#F3F4F6',
                                borderRadius: 12,
                            }}
                            onPress={() => setRequirePin(true)}
                        >
                            <Text style={{ color: requirePin ? 'white' : '#374151', fontWeight: '600' }}>
                                Yes
                            </Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={{
                                flex: 1,
                                padding: 16,
                                backgroundColor: !requirePin ? '#10B981' : '#F3F4F6',
                                borderRadius: 12,
                            }}
                            onPress={() => setRequirePin(false)}
                        >
                            <Text style={{ color: !requirePin ? 'white' : '#374151', fontWeight: '600' }}>
                                No
                            </Text>
                        </TouchableOpacity>
                    </View>
                )}

                {/* Save Button */}
                {deviceType && (
                    <TouchableOpacity
                        style={{
                            backgroundColor: '#3B82F6',
                            padding: 16,
                            borderRadius: 12,
                            marginTop: 24,
                            opacity: saving ? 0.7 : 1,
                        }}
                        onPress={handleRegister}
                        disabled={saving}
                    >
                        {saving ? (
                            <ActivityIndicator color="white" />
                        ) : (
                            <Text style={{ color: 'white', textAlign: 'center', fontWeight: '600', fontSize: 16 }}>
                                Save & Lock Device
                            </Text>
                        )}
                    </TouchableOpacity>
                )}
            </ScrollView>
        </Stack>
    );
}
