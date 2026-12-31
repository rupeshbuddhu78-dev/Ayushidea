import { Schema, model } from 'mongoose';
export const Customer = model('Customer', new Schema({
  mobile: { type: String, required: true, unique: true },
  name: String, email: String, address: String, licence: String,
  bookings: { type: Number, default: 0 },
}, { timestamps: true }));
