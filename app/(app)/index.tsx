import { authClient } from "@/lib/auth-client";
import { Redirect } from "expo-router";
import { ActivityIndicator, View } from "react-native";


export default function Index() {
    const { data: session, isPending: isSessionLoading } = authClient.useSession();

    if (isSessionLoading || !session) {
        return (
            <View className="flex-1 items-center justify-center">
                <ActivityIndicator />
            </View>
        )
    }

    return <Redirect href="/(auth)" />

}