const mongoose = require("mongoose");
const { keys } = require("../keys");

const connectDB = async () => {
  try {
    await mongoose.connect(keys.url_db);
    console.log("Connected to MongoDB successfully!");
  } catch (error) {
    console.error("MongoDB connection error:", error);
    process.exit(1);
  }
};

module.exports = { connectDB };
