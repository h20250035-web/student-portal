const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI environment variable is not set");
    }

    const options = {
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    };

    await mongoose.connect(process.env.MONGO_URI, options);

    console.log("✅ MongoDB Connected successfully");
    return mongoose.connection;
  } catch (error) {
    console.error("❌ MongoDB Connection Error");
    console.error(`Error Details: ${error.message}`);

    if (error.name === "MongoServerError") {
      console.error("MongoDB server error - check if mongod service is running");
    } else if (error.name === "MongoNetworkError") {
      console.error("Network error - verify MongoDB is listening on the specified host/port");
    } else if (error.name === "MongoAuthenticationError") {
      console.error("Authentication error - verify username/password in MONGO_URI");
    }

    process.exit(1);
  }
};

module.exports = connectDB;