import * as SecureStore from 'expo-secure-store';

const DEVICE_ID_KEY = 'tinypos_device_id';

export async function getDeviceId(): Promise<string> {
    let deviceId = await SecureStore.getItemAsync(DEVICE_ID_KEY);
    
    if (!deviceId) {
        deviceId = `device_${Date.now()}_${Math.random().toString(36).substring(2, 15)}`;
        await SecureStore.setItemAsync(DEVICE_ID_KEY, deviceId);
    }
    
    return deviceId;
}

export async function getDeviceType(): Promise<'cashier' | 'kitchen' | 'display' | 'kiosk' | null> {
    return await SecureStore.getItemAsync('tinypos_device_type') as any;
}

export async function setDeviceType(type: 'cashier' | 'kitchen' | 'display' | 'kiosk'): Promise<void> {
    await SecureStore.setItemAsync('tinypos_device_type', type);
}

export async function getDeviceConfig(): Promise<{
    deviceId: string;
    branchId: string;
    type: 'cashier' | 'kitchen' | 'display' | 'kiosk';
    registered: boolean;
} | null> {
    const config = await SecureStore.getItemAsync('tinypos_device_config');
    if (config) {
        try {
            return JSON.parse(config);
        } catch {
            return null;
        }
    }
    return null;
}

export async function setDeviceConfig(config: {
    deviceId: string;
    branchId: string;
    type: 'cashier' | 'kitchen' | 'display' | 'kiosk';
    registered: boolean;
}): Promise<void> {
    await SecureStore.setItemAsync('tinypos_device_config', JSON.stringify(config));
}

export async function clearDeviceConfig(): Promise<void> {
    await SecureStore.deleteItemAsync('tinypos_device_config');
}
