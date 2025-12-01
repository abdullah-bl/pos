import clientPromise from "@/lib/db";
import type { MongoClient } from "mongodb";

async function main() {
    try {
        const client: MongoClient = await clientPromise;
        const db = client.db();
        console.log("Connected to MongoDB");

        // Screen indexes
        await db.collection("screen").createIndex({ userId: 1 });
        // await db.collection("screen").createIndex({ pairingCode: 1 }, { unique: true });
        console.log("Created screen indexes");

        // Playlist indexes
        await db.collection("playlist").createIndex({ userId: 1 });
        console.log("Created playlist indexes");

        // Media indexes
        await db.collection("media").createIndex({ userId: 1 });
        console.log("Created media indexes");

        // Device indexes
        await db.collection("device").createIndex({ token: 1 }, { unique: true });
        await db.collection("device").createIndex({ screenId: 1 });
        await db.collection("device").createIndex({ code: 1 }, { unique: true });
        console.log("Created device indexes");

        console.log("Database setup completed successfully");
        process.exit(0);
    } catch (error) {
        console.error("Database setup failed:", error);
        process.exit(1);
    }
}

main().catch(console.error);
