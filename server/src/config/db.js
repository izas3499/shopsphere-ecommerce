const mongoose = require('mongoose');

const connectDB = async () => {
  const { MONGO_URI } = process.env;

  if (!MONGO_URI) {
    const error = new Error('MONGO_URI is not configured.');
    console.error('MongoDB connection failed:', error.message);
    process.exit(1);
    throw error;
  }

  try {
    const connection = await mongoose.connect(MONGO_URI);
    console.log(`MongoDB connected successfully: ${connection.connection.host}`);
    return connection;
  } catch (error) {
    console.error('MongoDB connection failed:', error.message);
    process.exit(1);
    throw error;
  }
};

module.exports = connectDB;
