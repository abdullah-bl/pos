import { View, Text, TouchableOpacity } from 'react-native';
import { Delete } from 'lucide-react-native';
import { useState, useEffect } from 'react';

interface PinKeypadProps {
    onPinComplete: (pin: string) => void;
    pinLength?: number;
    loading?: boolean;
    error?: string;
}

export function PinKeypad({ onPinComplete, pinLength = 4, loading, error }: PinKeypadProps) {
    const [pin, setPin] = useState('');
    const [shake, setShake] = useState(false);

    const handlePress = (digit: string) => {
        if (pin.length >= pinLength) return;
        
        const newPin = pin + digit;
        setPin(newPin);
        
        if (newPin.length === pinLength) {
            setTimeout(() => {
                onPinComplete(newPin);
            }, 100);
        }
    };

    const handleDelete = () => {
        setPin(pin.slice(0, -1));
    };

    const handleError = () => {
        setShake(true);
        setTimeout(() => {
            setShake(false);
            setPin('');
        }, 500);
    };

    useEffect(() => {
        if (error) {
            handleError();
        }
    }, [error]);

    const digits = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'del'];

    return (
        <View style={{ alignItems: 'center' }}>
            {/* PIN Dots */}
            <View 
                style={{ 
                    flexDirection: 'row', 
                    gap: 16, 
                    marginBottom: 48,
                    transform: [{ translateX: shake ? -10 : 0 }],
                }}
            >
                {Array.from({ length: pinLength }).map((_, i) => (
                    <View
                        key={i}
                        style={{
                            width: 16,
                            height: 16,
                            borderRadius: 8,
                            backgroundColor: i < pin.length ? '#3B82F6' : '#E5E7EB',
                        }}
                    />
                ))}
            </View>

            {/* Error Message */}
            {error && (
                <Text style={{ color: '#EF4444', marginBottom: 16 }}>
                    {error}
                </Text>
            )}

            {/* Keypad */}
            <View style={{ gap: 16 }}>
                {[[1, 2, 3], [4, 5, 6], [7, 8, 9], ['', 0, 'del']].map((row, rowIndex) => (
                    <View key={rowIndex} style={{ flexDirection: 'row', gap: 16 }}>
                        {row.map((digit, colIndex) => (
                            <TouchableOpacity
                                key={colIndex}
                                style={{
                                    width: 72,
                                    height: 72,
                                    borderRadius: 36,
                                    backgroundColor: digit === '' ? 'transparent' : '#F3F4F6',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    opacity: loading ? 0.5 : 1,
                                }}
                                onPress={() => {
                                    if (digit === 'del') {
                                        handleDelete();
                                    } else if (digit !== '') {
                                        handlePress(digit.toString());
                                    }
                                }}
                                disabled={loading || digit === ''}
                            >
                                {digit === 'del' ? (
                                    <Delete size={24} color="#374151" />
                                ) : digit === '' ? null : (
                                    <Text style={{ fontSize: 28, fontWeight: '600' }}>
                                        {digit}
                                    </Text>
                                )}
                            </TouchableOpacity>
                        ))}
                    </View>
                ))}
            </View>
        </View>
    );
}
