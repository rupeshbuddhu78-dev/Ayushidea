import { Schema, model } from 'mongoose';
export const STATUSES = ['Pending', 'Confirmed', 'Rejected', 'Active', 'Completed', 'Cancelled'];
export const HOLDS_BIKE = ['Confirmed', 'Active']; // these keep others from taking the same days
export const NEXT = { Pending: ['Confirmed', 'Rejected', 'Cancelled'], Confirmed: ['Active', 'Cancelled'], Active: ['Completed'], Rejected: [], Completed: [], Cancelled: [] };
const schema = new Schema({
  bookingId: { type: String, required: true, unique: true },
  bike: { type: Schema.Types.ObjectId, ref: 'Bike', required: true, index: true },
  account: { type: Schema.Types.ObjectId, ref: 'Customer', default: null, index: true },
  bikeName: String, bikeSlug: String, bikeImage: String, pickupLocation: String,
  customer: { name: String, mobile: String, email: String, address: String, licence: String },
  from: { type: String, required: true }, // YYYY-MM-DD
  to: { type: String, required: true },
  days: Number,
  parts: [{ _id: false, count: Number, unit: String, rate: Number, amount: Number }],
  total: Number, // rent; the deposit is refundable and kept apart
  deposit: Number,
  status: { type: String, enum: STATUSES, default: 'Pending', index: true },
  note: { type: String, default: '' },
}, { timestamps: true });
export const Booking = model('Booking', schema);
