import { Schema, model } from 'mongoose';
export const CATEGORIES = ['Sports', 'Cruiser', 'Scooter', 'Adventure', 'Premium'];
const image = new Schema({ url: { type: String, required: true }, publicId: { type: String, default: '' }, credit: { type: String, default: '' } }, { _id: false });
export const Bike = model('Bike', new Schema({
  name: { type: String, required: true, trim: true },
  slug: { type: String, required: true, unique: true },
  brand: { type: String, required: true, trim: true },
  modelYear: { type: Number, default: null },
  category: { type: String, enum: CATEGORIES, required: true },
  description: { type: String, default: '' },
  images: { type: [image], default: [] },
  engineCc: { type: Number, default: 0 },
  mileage: { type: Number, default: 0 }, // km per litre
  power: { type: String, default: '' },
  gears: { type: String, default: '' },
  fuel: { type: String, default: 'Petrol' },
  seats: { type: Number, default: 2 },
  price: { daily: { type: Number, required: true }, weekly: { type: Number, default: 0 }, monthly: { type: Number, default: 0 } },
  deposit: { type: Number, default: 0 },
  pickupLocation: { type: String, default: '' },
  rules: { type: [String], default: [] },
  documents: { type: [String], default: [] },
  available: { type: Boolean, default: true },
  featured: { type: Boolean, default: false },
  demo: { type: Boolean, default: false },
}, { timestamps: true }));
