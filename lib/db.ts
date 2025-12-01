import { MongoClient } from 'mongodb';

if (!process.env.MONGODB_URI) {
    console.warn('MONGODB_URI is not defined in .env, using default local URI');
}

const uri = process.env.MONGODB_URI!

let client: MongoClient;
let clientPromise: Promise<MongoClient>;

if (process.env.NODE_ENV === 'development') {
    // In development mode, use a global variable so that the value
    // is preserved across module reloads caused by HMR (Hot Module Replacement).
    let globalWithMongo = global as typeof globalThis & {
        _mongoClientPromise?: Promise<MongoClient>;
        _mongoClient?: MongoClient;
    };

    if (!globalWithMongo._mongoClient || !globalWithMongo._mongoClientPromise) {
        client = new MongoClient(uri);
        globalWithMongo._mongoClient = client;
        globalWithMongo._mongoClientPromise = client.connect();
    } else {
        client = globalWithMongo._mongoClient;
    }
    clientPromise = globalWithMongo._mongoClientPromise;
} else {
    // In production mode, it's best to not use a global variable.
    client = new MongoClient(uri);
    clientPromise = client.connect();
}

export { client };
export default clientPromise;
