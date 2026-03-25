import { Icon, Label, NativeTabs } from 'expo-router/unstable-native-tabs';

export default function MerchantTabsLayout() {
    return (
        <NativeTabs>
            <NativeTabs.Trigger name="index">
                <Icon sf={{ default: 'house', selected: 'house.fill' }} />
                <Label>Dashboard</Label>
            </NativeTabs.Trigger>
            <NativeTabs.Trigger name="orders">
                <Icon sf={{ default: 'list.bullet', selected: 'list.bullet' }} />
                <Label>Orders</Label>
            </NativeTabs.Trigger>
            <NativeTabs.Trigger name="products">
                <Icon sf={{ default: 'fork.knife', selected: 'fork.knife' }} />
                <Label>Menu</Label>
            </NativeTabs.Trigger>
            <NativeTabs.Trigger name="tables">
                <Icon sf={{ default: 'tablecells', selected: 'tablecells.fill' }} />
                <Label>Tables</Label>
            </NativeTabs.Trigger>
            <NativeTabs.Trigger name="settings">
                <Icon sf={{ default: 'gear', selected: 'gear' }} />
                <Label>Settings</Label>
            </NativeTabs.Trigger>
        </NativeTabs>
    );
}
