import * as SecureStore from 'expo-secure-store';

const DEVICE_CONFIG_KEY = 'tinypos_device_config';

export async function getDeviceConfig(): Promise<{
    deviceId: string;
    branchId: string;
    organizationId: string;
    type: 'cashier' | 'kitchen' | 'display' | 'kiosk';
    registered: boolean;
} | null> {
    try {
        const config = await SecureStore.getItemAsync(DEVICE_CONFIG_KEY);
        if (config) {
            return JSON.parse(config);
        }
    } catch (error) {
        console.error('Error loading device config:', error);
    }
    return null;
}

export async function setDeviceConfig(config: {
    deviceId: string;
    branchId: string;
    organizationId: string;
    type: 'cashier' | 'kitchen' | 'display' | 'kiosk';
    registered: boolean;
}): Promise<void> {
    try {
        await SecureStore.setItemAsync(DEVICE_CONFIG_KEY, JSON.stringify(config));
    } catch (error) {
        console.error('Error saving device config:', error);
    }
}

export async function clearDeviceConfig(): Promise<void> {
    try {
        await SecureStore.deleteItemAsync(DEVICE_CONFIG_KEY);
    } catch (error) {
        console.error('Error clearing device config:', error);
    }
}
