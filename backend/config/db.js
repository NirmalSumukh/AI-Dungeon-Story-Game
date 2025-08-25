// backend/config/db.js
// Mongoose connection helper to centralize DB setup and events.

import mongoose from 'mongoose';

export async function connectDB(uri) {
  if (!uri) throw new Error('MONGO_URI is missing');
  mongoose.set('strictQuery', true);
  try {
    await mongoose.connect(uri, {
      autoIndex: true
    });
    // eslint-disable-next-line no-console
    console.log('MongoDB connected');
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('MongoDB connection error:', err);
    process.exit(1);
  }

  mongoose.connection.on('error', (err) => {
    // eslint-disable-next-line no-console
    console.error('MongoDB runtime error:', err);
  });
}
