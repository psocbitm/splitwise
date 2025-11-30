// backend/src/libs/db.js
// FIXED: Added reconnection logic and better error handling

import mongoose from "mongoose";

let isConnected = false;

export const connectDB = async () => {
  // Prevent duplicate connections
  if (isConnected) {
    console.log("MongoDB already connected");
    return;
  }

  try {
    // FIXED: Add connection options for better stability
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 5000, // Timeout after 5s instead of 30s
      socketTimeoutMS: 45000, // Close sockets after 45s of inactivity
      maxPoolSize: 10, // Maintain up to 10 socket connections
    });

    isConnected = true;
    console.log(`MongoDB Connected: ${conn.connection.host}`);

    // FIXED: Handle connection events
    mongoose.connection.on("connected", () => {
      console.log("Mongoose connected to MongoDB");
      isConnected = true;
    });

    mongoose.connection.on("error", (err) => {
      console.error("Mongoose connection error:", err);
      isConnected = false;
    });

    mongoose.connection.on("disconnected", () => {
      console.log("Mongoose disconnected from MongoDB");
      isConnected = false;

      // FIXED: Attempt to reconnect after 5 seconds
      setTimeout(() => {
        console.log("Attempting to reconnect to MongoDB...");
        connectDB().catch(console.error);
      }, 5000);
    });

    // FIXED: Graceful shutdown
    process.on("SIGINT", async () => {
      await mongoose.connection.close();
      console.log("MongoDB connection closed through app termination");
      process.exit(0);
    });
  } catch (error) {
    console.error("MongoDB connection error:", error);
    isConnected = false;
    throw error;
  }
};

// FIXED: Export connection status checker
export const isDBConnected = () => isConnected;
