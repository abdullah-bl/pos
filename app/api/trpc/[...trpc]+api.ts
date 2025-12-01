import { createContext } from "@/server/trpc/context";
import { appRouter } from "@/server/trpc/root";
import { fetchRequestHandler } from "@trpc/server/adapters/fetch";

const handler = (req: Request) => {
    return fetchRequestHandler({
        endpoint: "/api/trpc",
        req,
        router: appRouter,
        createContext: () => createContext(req),
    });
};

export { handler as GET, handler as POST };
