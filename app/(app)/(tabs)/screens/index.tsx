import Icon from "@/components/ui/icons";
import { FlashList } from "@shopify/flash-list";
import { Link, router, Stack } from "expo-router";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { useUniwind } from "uniwind";



const data: { id: number; name: string; status: 'online' | 'offline'; lastPing: Date }[] = [
    {
        id: 0,
        name: 'All Screens',
        status: 'online',
        lastPing: new Date(),
    },
    {
        id: 1,
        name: 'Screen 1',
        status: 'online',
        lastPing: new Date(),
    },
    {
        id: 2,
        name: 'Screen 2',
        status: 'offline',
        lastPing: new Date(),
    },
    {
        id: 3,
        name: 'Screen 3',
        status: 'online',
        lastPing: new Date(),
    },
] as const;


const ScreenItem = ({ item, index }: { item: any, index: number }) => {
    return (
        <Link href={`/(app)/(tabs)/screens/${index}`} asChild>
            <Pressable className="p-4 bg-white dark:bg-black rounded-lg mb-2 flex-row items-center justify-between border border-gray-200 dark:border-gray-800">
                <View className="flex-1 gap-2">
                    <View className="flex-row items-center gap-2">
                        <Icon name="Tv" size={24} color="black" />
                        <Text className="text-lg font-bold text-black dark:text-white">Screen {index + 1}</Text>
                    </View>

                    <View className="flex-row items-center justify-between gap-2">
                        <View className="flex-row items-center gap-2">
                            <View className="w-2 h-2 bg-green-500 rounded-full animate-pulse self-center" />
                            <Text className="text-xs text-gray-500 dark:text-gray-400">
                                Online
                            </Text>
                        </View>

                        <Text className="text-xs text-gray-500 dark:text-gray-400">
                            Last Ping: {new Date().toLocaleDateString()}
                        </Text>
                    </View>
                </View>
                <Icon name="ArrowRight" size={20} color="gray" />
            </Pressable>
        </Link>
    )
}

export default function Screens() {
    const { theme } = useUniwind();
    const [search, setSearch] = useState('');
    const filteredData = data.filter((item) => item.name.toLowerCase().includes(search.toLowerCase()));
    return (
        <>
            <Stack.Screen
                options={{
                    headerBlurEffect: 'light',
                    headerTransparent: true,
                    headerRight: () => <Pressable
                        className="px-4"
                        onPress={() => router.push('/(app)/(tabs)/screens/create')}>
                        <Icon name="Plus" size={24} color={theme === 'dark' ? 'white' : 'black'} />
                    </Pressable>
                    ,
                    headerSearchBarOptions: {
                        placeholder: 'Search',
                        onChangeText(e) {
                            setSearch(e.nativeEvent.text);
                        },
                    }
                }}
            />
            <FlashList
                className="flex-1 px-4 bg-white dark:bg-black"
                data={filteredData}
                contentContainerClassName="gap-2"
                renderItem={({ item, index }) => <ScreenItem item={item} index={index} />}
                keyExtractor={(item, index) => index.toString()}
                showsVerticalScrollIndicator={false}
                pagingEnabled
                contentInsetAdjustmentBehavior="automatic"
                contentContainerStyle={{
                    paddingBottom: 100,
                }}
            />
        </>
    )
}