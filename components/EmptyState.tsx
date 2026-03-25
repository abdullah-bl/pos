import { View, Text, StyleSheet } from 'react-native';

export function EmptyState({ 
    icon, 
    title, 
    description,
    action 
}: {
    icon?: string;
    title: string;
    description?: string;
    action?: React.ReactNode;
}) {
    return (
        <View style={styles.container}>
            <Text style={styles.icon}>{icon || '📭'}</Text>
            <Text style={styles.title}>{title}</Text>
            {description && (
                <Text style={styles.description}>{description}</Text>
            )}
            {action && (
                <View style={styles.actionContainer}>
                    {action}
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
    },
    icon: {
        fontSize: 64,
        marginBottom: 16,
    },
    title: {
        fontSize: 20,
        fontWeight: '600',
        color: '#111827',
        marginBottom: 8,
        textAlign: 'center',
    },
    description: {
        fontSize: 14,
        color: '#6B7280',
        textAlign: 'center',
        marginBottom: 24,
    },
    actionContainer: {
        marginTop: 8,
    },
});
