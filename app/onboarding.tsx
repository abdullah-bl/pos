import { Stack } from 'expo-router/stack';
import { ScrollView, Text, View, TouchableOpacity, TextInput, ActivityIndicator } from 'react-native';
import { useConvexAuth, useMutation, useQuery } from 'convex/react';
import { api } from '@/convex/_generated/api';
import { useState } from 'react';
import { useRouter } from 'expo-router';
import { CheckCircle, Building2, MapPin } from 'lucide-react-native';

export default function OnboardingScreen() {
    const router = useRouter();
    const { isAuthenticated } = useConvexAuth();
    
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
    
    // Organization data
    const [orgName, setOrgName] = useState('');
    const [currency, setCurrency] = useState('SAR');
    const [taxRate, setTaxRate] = useState('15');
    const [taxEnabled, setTaxEnabled] = useState(true);
    
    // Branch data
    const [branchName, setBranchName] = useState('');
    const [branchCity, setBranchCity] = useState('');
    
    const createOrg = useMutation(api.organizations.create);
    const syncUser = useMutation(api.user.syncFromClerk);
    
    const handleCreate = async () => {
        if (!orgName || !branchName) {
            return;
        }
        
        setLoading(true);
        
        try {
            // Sync user first
            await syncUser();
            
            // Create organization
            const result = await createOrg({
                name: orgName,
                currency,
                taxRate: parseFloat(taxRate) || 15,
                taxEnabled,
            });
            
            // Success - go to dashboard
            setStep(3);
            
            setTimeout(() => {
                router.replace('/(app)/(owner)');
            }, 1500);
        } catch (error: any) {
            console.error('Failed to create organization:', error);
            alert(error.message || 'Failed to create organization');
        } finally {
            setLoading(false);
        }
    };
    
    if (!isAuthenticated) {
        return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                <Text>Please sign in first</Text>
            </View>
        );
    }
    
    return (
        <ScrollView 
            contentInsetAdjustmentBehavior="automatic"
            style={{ flex: 1, backgroundColor: 'white' }}
            contentContainerStyle={{ padding: 24 }}
        >
            {/* Progress */}
            <View style={{ flexDirection: 'row', marginBottom: 32, gap: 8 }}>
                {[1, 2, 3].map((s) => (
                    <View
                        key={s}
                        style={{
                            flex: 1,
                            height: 4,
                            backgroundColor: step >= s ? '#3B82F6' : '#E5E7EB',
                            borderRadius: 2,
                        }}
                    />
                ))}
            </View>
            
            {/* Step 1: Organization Info */}
            {step === 1 && (
                <>
                    <View style={{ alignItems: 'center', marginBottom: 32 }}>
                        <View style={{
                            width: 64,
                            height: 64,
                            borderRadius: 32,
                            backgroundColor: '#DBEAFE',
                            alignItems: 'center',
                            justifyContent: 'center',
                            marginBottom: 16,
                        }}>
                            <Building2 size={32} color="#3B82F6" />
                        </View>
                        <Text style={{ fontSize: 24, fontWeight: '700' }}>Create your business</Text>
                        <Text style={{ color: '#6B7280', marginTop: 8, textAlign: 'center' }}>
                            Tell us about your restaurant
                        </Text>
                    </View>
                    
                    <Text style={{ color: '#6B7280', marginBottom: 4 }}>Business Name *</Text>
                    <TextInput
                        style={{
                            borderWidth: 1,
                            borderColor: '#E5E7EB',
                            borderRadius: 12,
                            padding: 16,
                            fontSize: 16,
                            marginBottom: 16,
                        }}
                        placeholder="e.g., Burger Palace"
                        value={orgName}
                        onChangeText={setOrgName}
                    />
                    
                    <Text style={{ color: '#6B7280', marginBottom: 4 }}>Currency</Text>
                    <View style={{ flexDirection: 'row', gap: 8, marginBottom: 16 }}>
                        {['SAR', 'USD', 'EUR', 'AED'].map((c) => (
                            <TouchableOpacity
                                key={c}
                                style={{
                                    flex: 1,
                                    padding: 12,
                                    backgroundColor: currency === c ? '#3B82F6' : '#F3F4F6',
                                    borderRadius: 8,
                                }}
                                onPress={() => setCurrency(c)}
                            >
                                <Text style={{
                                    color: currency === c ? 'white' : '#374151',
                                    textAlign: 'center',
                                    fontWeight: '600',
                                }}>
                                    {c}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                    
                    <Text style={{ color: '#6B7280', marginBottom: 4 }}>Tax Rate (%)</Text>
                    <TextInput
                        style={{
                            borderWidth: 1,
                            borderColor: '#E5E7EB',
                            borderRadius: 12,
                            padding: 16,
                            fontSize: 16,
                            marginBottom: 16,
                        }}
                        placeholder="15"
                        value={taxRate}
                        onChangeText={setTaxRate}
                        keyboardType="numeric"
                    />
                    
                    <TouchableOpacity
                        style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            padding: 16,
                            backgroundColor: '#F3F4F6',
                            borderRadius: 12,
                            marginBottom: 24,
                        }}
                        onPress={() => setTaxEnabled(!taxEnabled)}
                    >
                        <Text style={{ fontWeight: '500' }}>Enable tax calculation</Text>
                        <View style={{
                            width: 48,
                            height: 28,
                            borderRadius: 14,
                            backgroundColor: taxEnabled ? '#10B981' : '#D1D5DB',
                            padding: 2,
                        }}>
                            <View style={{
                                width: 24,
                                height: 24,
                                borderRadius: 12,
                                backgroundColor: 'white',
                                transform: [{ translateX: taxEnabled ? 20 : 0 }],
                            }} />
                        </View>
                    </TouchableOpacity>
                    
                    <TouchableOpacity
                        style={{
                            backgroundColor: orgName ? '#3B82F6' : '#D1D5DB',
                            padding: 16,
                            borderRadius: 12,
                        }}
                        onPress={() => setStep(2)}
                        disabled={!orgName}
                    >
                        <Text style={{ color: 'white', textAlign: 'center', fontWeight: '600', fontSize: 16 }}>
                            Continue
                        </Text>
                    </TouchableOpacity>
                </>
            )}
            
            {/* Step 2: Branch Info */}
            {step === 2 && (
                <>
                    <View style={{ alignItems: 'center', marginBottom: 32 }}>
                        <View style={{
                            width: 64,
                            height: 64,
                            borderRadius: 32,
                            backgroundColor: '#D1FAE5',
                            alignItems: 'center',
                            justifyContent: 'center',
                            marginBottom: 16,
                        }}>
                            <MapPin size={32} color="#10B981" />
                        </View>
                        <Text style={{ fontSize: 24, fontWeight: '700' }}>Your first branch</Text>
                        <Text style={{ color: '#6B7280', marginTop: 8, textAlign: 'center' }}>
                            Where is your restaurant located?
                        </Text>
                    </View>
                    
                    <Text style={{ color: '#6B7280', marginBottom: 4 }}>Branch Name *</Text>
                    <TextInput
                        style={{
                            borderWidth: 1,
                            borderColor: '#E5E7EB',
                            borderRadius: 12,
                            padding: 16,
                            fontSize: 16,
                            marginBottom: 16,
                        }}
                        placeholder="e.g., Main Branch or Riyadh Branch"
                        value={branchName}
                        onChangeText={setBranchName}
                    />
                    
                    <Text style={{ color: '#6B7280', marginBottom: 4 }}>City (Optional)</Text>
                    <TextInput
                        style={{
                            borderWidth: 1,
                            borderColor: '#E5E7EB',
                            borderRadius: 12,
                            padding: 16,
                            fontSize: 16,
                            marginBottom: 24,
                        }}
                        placeholder="e.g., Riyadh"
                        value={branchCity}
                        onChangeText={setBranchCity}
                    />
                    
                    <View style={{ flexDirection: 'row', gap: 12 }}>
                        <TouchableOpacity
                            style={{
                                flex: 1,
                                backgroundColor: '#F3F4F6',
                                padding: 16,
                                borderRadius: 12,
                            }}
                            onPress={() => setStep(1)}
                        >
                            <Text style={{ textAlign: 'center', fontWeight: '600' }}>
                                Back
                            </Text>
                        </TouchableOpacity>
                        
                        <TouchableOpacity
                            style={{
                                flex: 2,
                                backgroundColor: branchName ? '#10B981' : '#D1D5DB',
                                padding: 16,
                                borderRadius: 12,
                            }}
                            onPress={handleCreate}
                            disabled={!branchName || loading}
                        >
                            {loading ? (
                                <ActivityIndicator color="white" />
                            ) : (
                                <Text style={{ color: 'white', textAlign: 'center', fontWeight: '600', fontSize: 16 }}>
                                    Create Business
                                </Text>
                            )}
                        </TouchableOpacity>
                    </View>
                </>
            )}
            
            {/* Step 3: Success */}
            {step === 3 && (
                <View style={{ alignItems: 'center', justifyContent: 'center', flex: 1, paddingVertical: 64 }}>
                    <CheckCircle size={80} color="#10B981" />
                    <Text style={{ fontSize: 24, fontWeight: '700', marginTop: 24 }}>
                        You're all set!
                    </Text>
                    <Text style={{ color: '#6B7280', marginTop: 8, textAlign: 'center' }}>
                        {orgName} has been created successfully
                    </Text>
                </View>
            )}
        </ScrollView>
    );
}
