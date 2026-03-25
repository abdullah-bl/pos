import { Icon, Label, NativeTabs } from 'expo-router/unstable-native-tabs';

export default function TabLayout() {
    return (
        <NativeTabs>
            <NativeTabs.Trigger name="index" role='search'>
                <Icon sf={{ default: 'house', selected: 'house.fill' }} />
                <Label>الرئيسية</Label>
            </NativeTabs.Trigger>
            <NativeTabs.Trigger name="bookings">
                <Icon sf={{ default: 'ticket', selected: 'ticket.fill' }} />
                <Label>حجوزاتي</Label>
            </NativeTabs.Trigger>
        </NativeTabs>
    );
}
