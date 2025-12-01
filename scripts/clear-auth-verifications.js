/**
 * Script to clear Better Auth verification collection
 * This removes old OTP verification records that may have invalid ObjectIds
 */

const { MongoClient } = require('mongodb');

const uri = process.env.MONGODB_URI || 'mongodb://192.168.8.156:27017/expo-app';

async function clearVerifications() {
    const client = new MongoClient(uri);

    try {
        await client.connect();
        console.log('Connected to MongoDB');

        const db = client.db();
        const verificationCollection = db.collection('verification');

        // Delete all verification records
        const result = await verificationCollection.deleteMany({});

        console.log(`✅ Deleted ${result.deletedCount} verification record(s)`);
        console.log('OTP verification collection has been cleared');

    } catch (error) {
        console.error('❌ Error:', error);
    } finally {
        await client.close();
        console.log('MongoDB connection closed');
    }
}

clearVerifications();
