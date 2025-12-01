import Icon from "@/components/ui/icons";
import { useLocalSearchParams } from "expo-router";
import { ScrollView, Text, View } from "react-native";



export default function ScreenDetail() {
    const { id } = useLocalSearchParams();
    return (
        <ScrollView className="flex-1 bg-white dark:bg-black p-4 gap-4">
            <View className="flex-row items-center gap-2">
                <Icon name="Tv" size={24} color="black" />
                <Text className="text-2xl font-bold text-black dark:text-white">Screen</Text>
            </View>
            <Text className="text-sm text-gray-500 dark:text-gray-400">
                This is the detail view for item {id}. The transition should have been smooth!
            </Text>
        </ScrollView>
    )
}