


import mongoose from "mongoose";

let isConnected = false;

export const connectDB = async () => {
  
  if (isConnected) {
    console.log("MongoDB already connected");
    return;
  }

  try {
    
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 5000, 
      socketTimeoutMS: 45000, 
      maxPoolSize: 10, 
    });

    isConnected = true;
    console.log(`MongoDB Connected: ${conn.connection.host}`);

    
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

      
      setTimeout(() => {
        console.log("Attempting to reconnect to MongoDB...");
        connectDB().catch(console.error);
      }, 5000);
    });

    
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


export const isDBConnected = () => isConnected;
