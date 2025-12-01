import ContentItem from "@/components/content/item";
import { useLocalSearchParams } from "expo-router";
import { Dimensions, Text, View } from "react-native";


export default function ContentDetail() {
    const { width } = Dimensions.get("window");
    const { id } = useLocalSearchParams();
    const index = typeof id === 'string' ? parseInt(id, 10) : 0;

    const ITEM_WIDTH = width - 32

    return (
        <View className="flex-1 bg-white p-4">
            <ContentItem item={null} index={index} width={ITEM_WIDTH} height={240} />
            <Text className="text-2xl font-bold">Content Detail {id}</Text>
            <Text className="text-gray-500 mt-2">
                This is the detail view for item {id}. The transition should have been smooth!
            </Text>
        </View>
    )
}