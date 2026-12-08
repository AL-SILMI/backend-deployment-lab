const mongoose = require('mongoose');

let lastDbError = null;

const connectDB = async () => {
  const uri = process.env.MONGODB_URI;

  if (!uri || uri === 'your_mongodb_connection_string') {
    lastDbError = 'MONGODB_URI is not configured in environment variables.';
    console.warn(`[DB] ${lastDbError}`);
    return false;
  }

  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
    });
    lastDbError = null;
    console.log(`[DB] MongoDB connected: ${conn.connection.host}`);
    return true;
  } catch (error) {
    lastDbError = error.message;
    console.error(`[DB] MongoDB connection error: ${error.message}`);
    return false;
  }
};

mongoose.connection.on('connected', () => {
  lastDbError = null;
});

mongoose.connection.on('disconnected', () => {
  if (!lastDbError) {
    lastDbError = 'MongoDB connection disconnected.';
  }
});

mongoose.connection.on('error', (err) => {
  lastDbError = err.message;
});

const isDatabaseConnected = () => mongoose.connection.readyState === 1;

const getDatabaseStatus = () => {
  const states = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };
  return states[mongoose.connection.readyState] || 'disconnected';
};

const getLastDbError = () => lastDbError;

module.exports = {
  connectDB,
  isDatabaseConnected,
  getDatabaseStatus,
  getLastDbError,
};
