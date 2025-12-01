import { trpc } from "@/lib/trpc";
import { useEffect } from "react";
import { Button, Dimensions, Text, View } from "react-native";
import QRCode from "react-native-qrcode-svg";

export default function Shasha() {
    const { width, height } = Dimensions.get("window");


    // mutation
    const { data, mutate: registerDevice, isPending: isLoading } = trpc.devices.register.useMutation({});

    // query
    // const { data: device, isPending: isLoadingDevice } = trpc.devices.getByCode.useQuery({ code: data?.code! }, {
    //     enabled: !!data?.code,
    //     retry: false, // Don't retry if the device is not found
    //     // refetchInterval: 1000, // Refetch every 1 second to check if the device is paired
    // });
    // console.log(device);

    useEffect(() => {
        console.log(data);
        handleRegisterDevice();
    }, [data]);

    const handleRegisterDevice = () => {
        registerDevice({
            info: {
                location: {},
                ip: "127.0.0.1",
                screenWidth: width,
                screenHeight: height,
            },
        });
        console.log(data);
    }

    return (
        <View className="flex-1 p-4 items-center justify-center bg-white dark:bg-black">
            <Text className="text-2xl font-bold text-black dark:text-white">Sha sha</Text>
            <Button title="Register Device" onPress={handleRegisterDevice} disabled={isLoading} />
            <Text className="text-black dark:text-white">{JSON.stringify(data)}</Text>

            {data?.code && <QRCode value={data?.code} size={200} />}
        </View>
    )
}