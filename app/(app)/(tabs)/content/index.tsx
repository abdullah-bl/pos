import ContentItem from "@/components/content/item";
import Upload from "@/components/content/upload";
import BottomSheet, { BottomSheetRef } from "@/components/ui/bottom-sheet";
import Icon from "@/components/ui/icons";
import { FlashList } from "@shopify/flash-list";
import { Stack } from "expo-router";
import React, { useRef } from "react";
import { Dimensions, Pressable, ScrollView } from "react-native";
import { useUniwind } from "uniwind";

const { width } = Dimensions.get("window");
const data = Array.from({ length: 100 });
const ITEM_WIDTH = width < 600 ? width / 2 - 20 : width / 3 - 20;
const NUMBER_OF_ITEMS_PER_ROW = width < 600 ? 2 : 3;


export default function ContentPage() {
    const { theme } = useUniwind();
    const bottomSheetRef = useRef<BottomSheetRef>(null);

    return (
        <>
            <Stack.Screen
                options={{
                    headerBlurEffect: 'light',
                    headerTransparent: true,
                    headerSearchBarOptions: {
                        placeholder: 'Search',
                    }

                }} />
            <FlashList
                className="flex-1 px-4 bg-white dark:bg-black"
                contentContainerClassName="gap-2"
                data={data}
                renderItem={({ item, index }) => <ContentItem item={item} index={index} width={ITEM_WIDTH} height={240} />}
                numColumns={NUMBER_OF_ITEMS_PER_ROW}
                keyExtractor={(item, index) => index.toString()}
                showsVerticalScrollIndicator={false}

                masonry
                contentInsetAdjustmentBehavior="automatic"
                contentContainerStyle={{
                    paddingBottom: 100,
                }}
            />

            <Pressable onPress={() => bottomSheetRef.current?.expand()} className="absolute bottom-24 right-4 bg-blue-500 rounded-full p-4">
                <Icon name="Plus" size={24} color="white" />
            </Pressable>

            <BottomSheet
                ref={bottomSheetRef}
                snapPoints={['50%']}
                showCloseButton={true}
                detached={false}

            >
                <ScrollView className="flex-1 bg-white dark:bg-black p-4 gap-4">
                    <Upload />
                </ScrollView>
            </BottomSheet>
        </>
    )
}