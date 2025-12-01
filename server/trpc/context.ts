import { auth } from "@/lib/auth";
import clientPromise from "@/lib/db";
import type { MongoClient } from "mongodb";

export interface Context {
    db: MongoClient;
    session: Awaited<ReturnType<typeof auth.api.getSession>> | null;
}

export async function createContext(req: Request): Promise<Context> {
    const client = await clientPromise;

    // Get session from better-auth
    const session = await auth.api.getSession({
        headers: req.headers,
    });

    return {
        db: client,
        session,
    };
}
