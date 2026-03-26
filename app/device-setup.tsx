import { ScrollView, Text, View, TouchableOpacity, TextInput, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useConvexAuth, useMutation, useQuery } from 'convex/react';
import { api } from '@/convex/_generated/api';
import { Id } from '@/convex/_generated/dataModel';
import { useState } from 'react';
import { useRouter } from 'expo-router';
import { Building2, ArrowLeft } from 'lucide-react-native';
import { setDeviceConfig } from '@/lib/device-auth';

export default function DeviceSetupScreen() {
    const router = useRouter();
    const { isAuthenticated } = useConvexAuth();
    
    const [selectedOrg, setSelectedOrg] = useState<string | null>(null);
    const [selectedBranch, setSelectedBranch] = useState<string | null>(null);
    const [deviceName, setDeviceName] = useState('');
    const [deviceType, setDeviceType] = useState<'cashier' | 'kitchen' | 'display' | 'kiosk'>('cashier');
    const [requirePin, setRequirePin] = useState(true);
    const [loading, setLoading] = useState(false);
    
    const user = useQuery(api.user.current);
    const organizations = useQuery(api.organizations.list, isAuthenticated ? {} : 'skip');
    const org = organizations?.find(o => o._id === selectedOrg);
    const branches = useQuery(api.branches.list, selectedOrg ? { organizationId: selectedOrg as Id<"organizations"> } : 'skip');
    
    const registerDevice = useMutation(api.devices.register);
    
    const handleRegister = async () => {
        if (!selectedOrg || !selectedBranch || !deviceName) return;
        
        setLoading(true);
        
        try {
            const deviceId = await registerDevice({
                organizationId: selectedOrg as Id<"organizations">,
                branchId: selectedBranch as Id<"branches">,
                name: deviceName,
                type: deviceType,
                requirePin,
            });
            
            await setDeviceConfig({
                deviceId: deviceId.toString(),
                organizationId: selectedOrg as Id<"organizations">,
                branchId: selectedBranch,
                type: deviceType as any,
                registered: true,
            });
            
            router.replace('/device-pin');
        } catch (error: any) {
            alert(error.message || 'Failed to register device');
        } finally {
            setLoading(false);
        }
    };
    
    if (!isAuthenticated) {
        return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                <Text>Please sign in first</Text>
                <TouchableOpacity onPress={() => router.push('/(auth)')}>
                    <Text style={{ color: '#3B82F6', marginTop: 8 }}>Sign In</Text>
                </TouchableOpacity>
            </View>
        );
    }
    
    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: 'white' }}>
            <ScrollView contentContainerStyle={{ padding: 24 }}>
                <View style={{ alignItems: 'center', marginBottom: 32 }}>
                    <Building2 size={48} color="#3B82F6" />
                    <Text style={{ fontSize: 24, fontWeight: '700', marginTop: 16 }}>
                        Setup this device
                    </Text>
                    <Text style={{ color: '#6B7280', marginTop: 8, textAlign: 'center' }}>
                        This device will be used by staff
                    </Text>
                </View>
                
                {/* Organization */}
                <Text style={{ marginBottom: 4 }}>Organization</Text>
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
                        <Text style={{ color: selectedOrg === org._id ? 'white' : '#374151', fontWeight: '600' }}>
                            {org.name}
                        </Text>
                    </TouchableOpacity>
                ))}
                
                {/* Branch */}
                {selectedOrg && (
                    <>
                        <Text style={{ marginBottom: 4, marginTop: 16 }}>Branch</Text>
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
                                <Text style={{ color: selectedBranch === branch._id ? 'white' : '#374151', fontWeight: '600' }}>
                                    {branch.name}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </>
                )}
                
                {/* Device Name */}
                {selectedBranch && (
                    <>
                        <Text style={{ marginBottom: 4, marginTop: 16 }}>Device Name</Text>
                        <TextInput
                            style={{ borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 12, padding: 16, marginBottom: 16 }}
                            placeholder="e.g., Cashier iPad 1"
                            value={deviceName}
                            onChangeText={setDeviceName}
                        />
                        
                        <Text style={{ marginBottom: 4 }}>Device Type</Text>
                        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
                            {['cashier', 'kitchen', 'display', 'kiosk'].map((type) => (
                                <TouchableOpacity
                                    key={type}
                                    style={{
                                        paddingVertical: 12,
                                        paddingHorizontal: 20,
                                        backgroundColor: deviceType === type ? '#3B82F6' : '#F3F4F6',
                                        borderRadius: 20,
                                    }}
                                    onPress={() => setDeviceType(type as any)}
                                >
                                    <Text style={{ color: deviceType === type ? 'white' : '#374151', textTransform: 'capitalize', fontWeight: '500' }}>
                                        {type}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                        
                        <Text style={{ marginBottom: 4 }}>Require PIN to access?</Text>
                        <View style={{ flexDirection: 'row', gap: 12, marginBottom: 24 }}>
                            <TouchableOpacity
                                style={{ flex: 1, padding: 16, backgroundColor: requirePin ? '#10B981' : '#F3F4F6', borderRadius: 12 }}
                                onPress={() => setRequirePin(true)}
                            >
                                <Text style={{ color: requirePin ? 'white' : '#374151', textAlign: 'center', fontWeight: '500' }}>Yes</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={{ flex: 1, padding: 16, backgroundColor: !requirePin ? '#10B981' : '#F3F4F6', borderRadius: 12 }}
                                onPress={() => setRequirePin(false)}
                            >
                                <Text style={{ color: !requirePin ? 'white' : '#374151', textAlign: 'center', fontWeight: '500' }}>No</Text>
                            </TouchableOpacity>
                        </View>
                        
                        <TouchableOpacity
                            style={{ backgroundColor: deviceName ? '#3B82F6' : '#D1D5DB', padding: 16, borderRadius: 12 }}
                            onPress={handleRegister}
                            disabled={!deviceName || loading}
                        >
                            {loading ? (
                                <ActivityIndicator color="white" />
                            ) : (
                                <Text style={{ color: 'white', textAlign: 'center', fontWeight: '600', fontSize: 16 }}>
                                    Save & Lock Device
                                </Text>
                            )}
                        </TouchableOpacity>
                    </>
                )}
            </ScrollView>
        </SafeAreaView>
    );
}
