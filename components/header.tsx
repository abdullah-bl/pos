import { Link } from "expo-router";
import { Pressable, Text, View } from "react-native";
import Icon from "./ui/icons";


export default function Header() {
    return (
        <View className="px-4 py-4 flex-row justify-between items-center">
            <Link href={"/(app)/profile" as any} asChild>
                <Pressable className="p-2 bg-gray-100 dark:bg-zinc-800 rounded-full">
                    <Icon name="User" size={20} />
                </Pressable>
            </Link>
            <View className="items-end">
                <Text className="text-sm text-zinc-500 font-medium">مرحباً بك في</Text>
                <Text className="text-xl font-bold text-black dark:text-white">طابور</Text>
            </View>
        </View>
    )
}
