import { Schema, model } from 'mongoose';
export const Customer = model('Customer', new Schema({
  mobile: { type: String, required: true, unique: true },
  name: String, email: String, address: String, licence: String,
  bookings: { type: Number, default: 0 },
  passwordHash: { type: String, default: '' }, // empty: booked before accounts existed
  tokenVersion: { type: Number, default: 0 }, // raised on a password change, which ends all logins
}, { timestamps: true }));
