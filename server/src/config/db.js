import mongoose from 'mongoose';
import { env } from './env.js';

mongoose.set('strictQuery', true);

let listenersAdded = false;
let connecting = null;

export async function connectDB(uri = env.MONGODB_URI) {
  if (mongoose.connection.readyState === 1) return mongoose.connection;
  // Serverless: many requests can arrive while the first connect is in flight — share it.
  if (connecting) return connecting;
  if (!listenersAdded) {
    listenersAdded = true;
    addListeners();
  }
  connecting = mongoose
    .connect(uri, { serverSelectionTimeoutMS: 10000, maxPoolSize: 5 })
    .then(() => mongoose.connection)
    .finally(() => {
      connecting = null;
    });
  return connecting;
}

function addListeners() {
  mongoose.connection.on('connected', () => {
    console.log(`✅ MongoDB connected: ${mongoose.connection.host}/${mongoose.connection.name}`);
  });
  mongoose.connection.on('error', (err) => console.error('❌ MongoDB error:', err.message));
  mongoose.connection.on('disconnected', () => console.warn('⚠️  MongoDB disconnected'));
}

export async function disconnectDB() {
  await mongoose.connection.close();
}
