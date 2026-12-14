// Vercel serverless entry: every /api/* request is rewritten here (see vercel.json)
// and handled by the same Express app that runs locally. The Mongo connection is
// opened once per warm instance and reused.
import app from '../server/src/app.js';
import { connectDB } from '../server/src/config/db.js';

export default async function handler(req, res) {
  try {
    await connectDB();
  } catch (err) {
    console.error('❌ MongoDB connection failed:', err.message);
    res.statusCode = 503;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ success: false, error: { code: 'DB_UNAVAILABLE', message: 'Database is unavailable, please try again shortly' } }));
    return;
  }
  return app(req, res);
}
