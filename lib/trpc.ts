import type { AppRouter } from "@/server/trpc/root";
import { httpBatchLink } from "@trpc/client";
import { createTRPCReact } from "@trpc/react-query";
import Constants from "expo-constants";
import superjson from "superjson";

// Get the base URL for API calls
function getBaseUrl() {
    // In Expo, we need to construct the URL from the dev server
    const debuggerHost = Constants.expoConfig?.hostUri;

    if (debuggerHost) {
        // Extract the hostname (removing port)
        const host = debuggerHost.split(':')[0];
        // Use the same port as the Expo dev server
        return `http://${debuggerHost}`;
    }

    // Fallback for production or if hostUri is not available
    return typeof window !== "undefined" ? window.location.origin : "";
}

export const trpc = createTRPCReact<AppRouter>();

export const trpcClient = trpc.createClient({
    links: [
        httpBatchLink({
            url: `${getBaseUrl()}/api/trpc`,
            transformer: superjson,
        }),
    ],
});
