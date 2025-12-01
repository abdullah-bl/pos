import { Image } from "expo-image";
import * as ImagePicker from 'expo-image-picker';
import { ImagePickerAsset } from "expo-image-picker";
import { useVideoPlayer, VideoView } from "expo-video";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { useUniwind } from "uniwind";
import Icon from "../ui/icons";



const Preview = ({ uri, type }: { uri: string, type: 'image' | 'video' }) => {
    const player = useVideoPlayer(uri, (player) => {
        player.loop = true;
        player.muted = true;
        player.play();
    });


    return type === 'video' ? (
        <VideoView
            style={{ width: 64, height: 64 }}
            player={player}
            contentFit="cover"
        />
    ) : (
        <Image source={{ uri }} style={{ width: 64, height: 64 }} contentFit="cover" />
    );
};

export default function Upload() {
    const { theme } = useUniwind();
    const [isUploading, setIsUploading] = useState(false);
    const [selectedFile, setSelectedFile] = useState<ImagePickerAsset | undefined>(undefined);

    const handlePickFile = async () => {
        try {
            const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ['images', 'videos'],
                quality: 1,
            });
            if (result.assets?.[0]) {
                setSelectedFile(result.assets[0]);
            }
        } catch (error) {
            console.error(error);
        }
    }



    return (
        <Pressable onPress={handlePickFile} className="border border-stone-200 dark:border-stone-800 rounded-lg p-4">
            <View className="flex-row items-center justify-between gap-4 w-full">
                <View className="flex-1 flex-row items-center gap-2">
                    <Icon name="Upload" size={24} color={theme === 'dark' ? 'white' : 'black'} />
                    <Text className="text-black dark:text-white text-lg font-medium">Upload</Text>
                </View>
                <View className="rounded-lg overflow-hidden w-16 h-16">
                    {selectedFile && <Preview uri={selectedFile.uri} type={selectedFile.mimeType?.includes('video') ? 'video' : 'image'} />}
                </View>
            </View>
        </Pressable>
    );
}