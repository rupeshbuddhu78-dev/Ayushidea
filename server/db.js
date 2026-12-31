import mongoose from 'mongoose';
import { MONGODB_URI, DB_NAME } from './config.js';
import { HttpError } from './lib/errors.js';
import { seed } from './seed.js';
import { adminFromSettings } from './admin-setup.js';
import { Admin, Booking, Bike } from './models/index.js';

mongoose.set('strictQuery', true);
let connecting;
export const dbReady = () => mongoose.connection.readyState === 1;

// Connects once. After a failure the next request tries again.
export async function connect() {
  if (!MONGODB_URI) throw new HttpError(503, 'The database is not set up yet: add MONGODB_URI in the hosting settings');
  if (MONGODB_URI.includes('YOUR_PASSWORD')) throw new HttpError(503, 'The database password is missing: add MONGODB_PASSWORD in the hosting settings');
  connecting ??= (async () => {
    await mongoose.connect(MONGODB_URI, { dbName: DB_NAME, serverSelectionTimeoutMS: 10000 });
    await Promise.all([Admin.init(), Booking.init(), Bike.init()]); // unique indexes must exist before the first write
    await adminFromSettings();
    await seed();
    console.log('Connected to MongoDB');
  })();
  try { await connecting; } catch (e) {
    connecting = null;
    console.error('MongoDB connection failed:', e.message);
    await mongoose.disconnect().catch(() => {});
    throw new HttpError(503, 'Could not connect to the database. Check MONGODB_URI and Network Access in MongoDB Atlas');
  }
}
