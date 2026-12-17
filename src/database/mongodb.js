const mongoose = require("mongoose");
const dns = require("node:dns").promises;

function getMongoHost(uri) {
    try {
        return new URL(uri).hostname;
    } catch {
        return null;
    }
}

async function connectMongoDB() {
    const uri = process.env.MONGODB_URI?.trim();

    if (!uri) {
        throw new Error("MONGODB_URI is missing. Add it to the root .env file or Pterodactyl environment variables.");
    }

    if (!/^mongodb(\+srv)?:\/\//i.test(uri)) {
        throw new Error("MONGODB_URI must start with mongodb:// or mongodb+srv://.");
    }

    const host = getMongoHost(uri);
    if (!host) {
        throw new Error("MONGODB_URI is not a valid MongoDB connection URL. Copy a fresh URI from Atlas > Connect > Drivers.");
    }

    // Resolve SRV independently so DNS failures are distinguished from
    // invalid credentials, Atlas IP access rules, and Mongoose errors.
    if (uri.startsWith("mongodb+srv://")) {
        try {
            const records = await dns.resolveSrv(`_mongodb._tcp.${host}`);
            if (!records.length) throw new Error("The MongoDB SRV lookup returned no records.");
            console.log(`MongoDB DNS resolved (${records.length} SRV record(s)).`);
        } catch (error) {
            const dnsError = new Error(
                `MongoDB DNS lookup failed for "${host}" (${error.code || error.message}). ` +
                "Verify the hostname by copying a fresh connection string from MongoDB Atlas > Connect > Drivers. " +
                "If the hostname is correct, ask your hosting provider to check outbound DNS/SRV resolution. " +
                "This happens before MongoDB checks your username or password."
            );
            dnsError.cause = error;
            throw dnsError;
        }
    }

    await mongoose.connect(uri, {
        serverSelectionTimeoutMS: 15000,
        connectTimeoutMS: 10000,
        socketTimeoutMS: 45000,
        maxPoolSize: 10,
        minPoolSize: 0,
        retryWrites: true
    });

    console.log("MongoDB connected successfully.");
    return mongoose.connection;
}

module.exports = { connectMongoDB };
