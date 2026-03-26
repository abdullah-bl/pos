
import { Link } from "expo-router";
import { Pressable } from "react-native";
import Animated from "react-native-reanimated";


const colors = [
    "#FFCDD2",
    "#EF9A9A",
    "#E57373",
    "#D32F2F",
    "#B71C1C",
    "#FFCDD2",
    "#EF9A9A",
    "#E57373",
    "#D32F2F",
    "#B71C1C",
]


type ContentItemProps = {
    item: any | null;
    index: number;
    width: number;
    height: number;
}

// Should be Shared Element 
export default function ContentItem({ item, index, width, height }: ContentItemProps) {
    return (
        <Link href={`/(app)/(tabs)/content/${index}` as any} asChild>
            <Pressable

                className="overflow-hidden rounded-lg mb-2"
                style={{ width, height, borderRadius: 12, marginBottom: 8 }}>
                <Animated.View

                    className={'flex-1 w-full h-full rounded-lg'}
                    style={{ width: width, height: height, backgroundColor: colors[index % colors.length] }}
                    sharedTransitionTag="content-item"
                />
            </Pressable>
        </Link>
    );
}