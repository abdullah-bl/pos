

import { Icon, Label, NativeTabs } from 'expo-router/unstable-native-tabs';

export default function TabLayout() {
    return (
        <NativeTabs>
            <NativeTabs.Trigger name="index">
                <Icon sf="house.fill" />
                <Label hidden>Home</Label>
            </NativeTabs.Trigger>
            <NativeTabs.Trigger name="content">
                <Icon sf="play.square.fill" />
                <Label hidden>Content</Label>
            </NativeTabs.Trigger>
            <NativeTabs.Trigger name="screens">
                <Icon sf="tv.fill" />
                <Label hidden>Screens</Label>
            </NativeTabs.Trigger>
            {/*<NativeTabs.Trigger name="profile" >
                <Icon sf="person.fill" />
                <Label hidden>Profile</Label>
            </NativeTabs.Trigger> */}
        </NativeTabs>
    );
}
