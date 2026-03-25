import { ScrollView, Text, View, TouchableOpacity, TextInput, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useConvexAuth, useMutation, useQuery } from 'convex/react';
import { api } from '@/convex/_generated/api';
import { useState } from 'react';
import { useRouter } from 'expo-router';
import { Building2, MapPin, CheckCircle } from 'lucide-react-native';

export default function OnboardingScreen() {
    const router = useRouter();
    const { isAuthenticated } = useConvexAuth();
    
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
    
    const [orgName, setOrgName] = useState('');
    const [currency, setCurrency] = useState('SAR');
    const [taxRate, setTaxRate] = useState('15');
    const [taxEnabled, setTaxEnabled] = useState(true);
    const [branchName, setBranchName] = useState('');
    
    const createOrg = useMutation(api.organizations.create);
    const syncUser = useMutation(api.user.syncFromClerk);
    
    const handleCreate = async () => {
        if (!orgName || !branchName) return;
        
        setLoading(true);
        
        try {
            await syncUser();
            
            await createOrg({
                name: orgName,
                currency,
                taxRate: parseFloat(taxRate) || 15,
                taxEnabled,
            });
            
            setStep(3);
            
            setTimeout(() => {
                router.replace('/(app)/(owner)');
            }, 1500);
        } catch (error: any) {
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
        <SafeAreaView style={{ flex: 1, backgroundColor: 'white' }}>
            <ScrollView contentContainerStyle={{ padding: 24 }}>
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
                
                {step === 1 && (
                    <>
                        <View style={{ alignItems: 'center', marginBottom: 32 }}>
                            <Building2 size={48} color="#3B82F6" />
                            <Text style={{ fontSize: 24, fontWeight: '700', marginTop: 16 }}>
                                Create your business
                            </Text>
                        </View>
                        
                        <Text style={{ marginBottom: 4 }}>Business Name *</Text>
                        <TextInput
                            style={{ borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 12, padding: 16, marginBottom: 16 }}
                            placeholder="e.g., Burger Palace"
                            value={orgName}
                            onChangeText={setOrgName}
                        />
                        
                        <Text style={{ marginBottom: 4 }}>Currency</Text>
                        <View style={{ flexDirection: 'row', gap: 8, marginBottom: 16 }}>
                            {['SAR', 'USD', 'EUR'].map((c) => (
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
                                    <Text style={{ color: currency === c ? 'white' : '#374151', textAlign: 'center', fontWeight: '600' }}>
                                        {c}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                        
                        <Text style={{ marginBottom: 4 }}>Tax Rate (%)</Text>
                        <TextInput
                            style={{ borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 12, padding: 16, marginBottom: 24 }}
                            placeholder="15"
                            value={taxRate}
                            onChangeText={setTaxRate}
                            keyboardType="numeric"
                        />
                        
                        <TouchableOpacity
                            style={{ backgroundColor: orgName ? '#3B82F6' : '#D1D5DB', padding: 16, borderRadius: 12 }}
                            onPress={() => setStep(2)}
                            disabled={!orgName}
                        >
                            <Text style={{ color: 'white', textAlign: 'center', fontWeight: '600', fontSize: 16 }}>
                                Continue
                            </Text>
                        </TouchableOpacity>
                    </>
                )}
                
                {step === 2 && (
                    <>
                        <View style={{ alignItems: 'center', marginBottom: 32 }}>
                            <MapPin size={48} color="#10B981" />
                            <Text style={{ fontSize: 24, fontWeight: '700', marginTop: 16 }}>
                                Your first branch
                            </Text>
                        </View>
                        
                        <Text style={{ marginBottom: 4 }}>Branch Name *</Text>
                        <TextInput
                            style={{ borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 12, padding: 16, marginBottom: 24 }}
                            placeholder="e.g., Main Branch"
                            value={branchName}
                            onChangeText={setBranchName}
                        />
                        
                        <View style={{ flexDirection: 'row', gap: 12 }}>
                            <TouchableOpacity
                                style={{ flex: 1, backgroundColor: '#F3F4F6', padding: 16, borderRadius: 12 }}
                                onPress={() => setStep(1)}
                            >
                                <Text style={{ textAlign: 'center', fontWeight: '600' }}>Back</Text>
                            </TouchableOpacity>
                            
                            <TouchableOpacity
                                style={{ flex: 2, backgroundColor: branchName ? '#10B981' : '#D1D5DB', padding: 16, borderRadius: 12 }}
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
                
                {step === 3 && (
                    <View style={{ alignItems: 'center', justifyContent: 'center', paddingVertical: 64 }}>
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
        </SafeAreaView>
    );
}
