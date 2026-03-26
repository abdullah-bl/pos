import { View, Text, TouchableOpacity, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery } from 'convex/react';
import { api } from '@/convex/_generated/api';
import { useState, useEffect } from 'react';
import { useRouter } from 'expo-router';
import { Shield, CheckCircle } from 'lucide-react-native';
import { getDeviceConfig } from '@/lib/device-auth';
import { PinKeypad } from '@/components/pin-keypad';

export default function DevicePinScreen() {
    const router = useRouter();
    const [deviceConfig, setDeviceConfig] = useState<any>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [staff, setStaff] = useState<any>(null);
    
    useEffect(() => {
        loadDeviceConfig();
    }, []);
    
    const loadDeviceConfig = async () => {
        const config = await getDeviceConfig();
        setDeviceConfig(config);
        
        if (!config?.registered) {
            router.replace('/device-setup');
        }
    };
    
    const organization = useQuery(
        api.organizations.get,
        deviceConfig?.organizationId ? { id: deviceConfig.organizationId } : 'skip'
    );
    
    const handlePinComplete = async (pin: string) => {
        setLoading(true);
        setError(null);
        
        try {
            const staffMember = await useQuery(api.staff.verifyPin, {
                organizationId: deviceConfig.organizationId,
                pin,
            });
            
            if (!staffMember) {
                setError('Invalid PIN. Please try again.');
                setLoading(false);
                return;
            }
            
            setStaff(staffMember);
            
            setTimeout(() => {
                switch (staffMember.role) {
                    case 'cashier':
                        router.replace('/(app)/(cashier)');
                        break;
                    case 'kitchen':
                        router.replace('/(app)/(kitchen)');
                        break;
                    default:
                        router.replace('/(app)');
                }
            }, 500);
        } catch (err) {
            setError('Something went wrong. Please try again.');
            setLoading(false);
        }
    };
    
    if (!deviceConfig) {
        return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                <ActivityIndicator size="large" />
            </View>
        );
    }
    
    if (staff) {
        return (
            <SafeAreaView style={{ flex: 1, backgroundColor: 'white', alignItems: 'center', justifyContent: 'center' }}>
                <CheckCircle size={64} color="#10B981" />
                <Text style={{ fontSize: 24, fontWeight: '700', marginTop: 16 }}>Welcome, {staff.name}!</Text>
                <Text style={{ color: '#6B7280', marginTop: 8 }}>Redirecting...</Text>
            </SafeAreaView>
        );
    }
    
    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: 'white', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24 }}>
            <View style={{ alignItems: 'center', marginBottom: 48 }}>
                <View style={{
                    width: 64,
                    height: 64,
                    borderRadius: 32,
                    backgroundColor: '#DBEAFE',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: 16,
                }}>
                    <Shield size={32} color="#3B82F6" />
                </View>
                <Text style={{ fontSize: 24, fontWeight: '700' }}>Enter your PIN</Text>
                <Text style={{ color: '#6B7280', marginTop: 8 }}>
                    {organization?.name || 'Organization'}
                </Text>
            </View>
            
            <PinKeypad 
                onPinComplete={handlePinComplete}
                loading={loading}
                error={error || undefined}
            />
            
            <TouchableOpacity 
                style={{ marginTop: 48, padding: 16 }}
                onPress={() => router.push('/(auth)')}
            >
                <Text style={{ color: '#6B7280', textAlign: 'center' }}>
                    Admin? Sign in here
                </Text>
            </TouchableOpacity>
        </SafeAreaView>
    );
}
