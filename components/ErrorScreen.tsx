import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { RefreshCw, X } from 'lucide-react-native';

interface ErrorScreenProps {
    message: string;
    onRetry?: () => void;
    onDismiss?: () => void;
}

export function ErrorScreen({ message, onRetry, onDismiss }: ErrorScreenProps) {
    return (
        <View style={styles.container}>
            <View style={styles.iconContainer}>
                <Text style={styles.icon}>⚠️</Text>
            </View>
            <Text style={styles.title}>Oops!</Text>
            <Text style={styles.message}>{message}</Text>
            
            <View style={styles.buttonContainer}>
                {onRetry && (
                    <TouchableOpacity style={styles.retryButton} onPress={onRetry}>
                        <RefreshCw size={16} color="#3B82F6" />
                        <Text style={styles.retryText}>Try Again</Text>
                    </TouchableOpacity>
                )}
                {onDismiss && (
                    <TouchableOpacity style={styles.dismissButton} onPress={onDismiss}>
                        <X size={16} color="#6B7280" />
                        <Text style={styles.dismissText}>Dismiss</Text>
                    </TouchableOpacity>
                )}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
        backgroundColor: '#F9FAFB',
    },
    iconContainer: {
        width: 64,
        height: 64,
        borderRadius: 32,
        backgroundColor: '#FEE2E2',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
    },
    icon: {
        fontSize: 32,
    },
    title: {
        fontSize: 24,
        fontWeight: '700',
        color: '#111827',
        marginBottom: 8,
    },
    message: {
        fontSize: 14,
        color: '#6B7280',
        textAlign: 'center',
        marginBottom: 24,
    },
    buttonContainer: {
        flexDirection: 'row',
        gap: 12,
    },
    retryButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        backgroundColor: '#EFF6FF',
        paddingHorizontal: 20,
        paddingVertical: 12,
        borderRadius: 8,
    },
    retryText: {
        color: '#3B82F6',
        fontWeight: '600',
    },
    dismissButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        backgroundColor: '#F3F4F6',
        paddingHorizontal: 20,
        paddingVertical: 12,
        borderRadius: 8,
    },
    dismissText: {
        color: '#6B7280',
        fontWeight: '600',
    },
});
