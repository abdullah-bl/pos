import Icon from "@/components/ui/icons";
import { Href, Link } from "expo-router";
import { icons } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";
import { useUniwind } from "uniwind";



const Card = ({ title, href, icon }: { title: string, href: Href, icon: keyof typeof icons }) => {
    const { theme } = useUniwind();
    return (
        <Link href={href} className="w-full" asChild>
            <Pressable className="w-full h-24 bg-gray-200 dark:bg-gray-800 rounded-lg p-4 items-center justify-center">
                <Icon name={icon} size={24} color={theme === 'dark' ? 'white' : 'black'} />
                <Text className="text-black dark:text-white text-center mt-2">{title}</Text>
            </Pressable>
        </Link>
    );
};

export default function Create() {
    return (
        <View className="flex-1 bg-white dark:bg-black p-4 items-center justify-center gap-4">

            <Card title="Upload" href="/(app)/(tabs)/content/create/upload" icon="Upload" />
            <Card title="Generate" href="/(app)/(tabs)/content/create/generate" icon="Bot" />
        </View>
    )
}