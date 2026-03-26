import { Redirect } from "expo-router";

export default function MerchantIndex() {
    return <Redirect href={"/(owner)/(tabs)" as any} />;
}