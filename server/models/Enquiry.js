import { Schema, model } from 'mongoose';
export const Enquiry = model('Enquiry', new Schema({
  name: String, mobile: String, email: String, message: String,
  read: { type: Boolean, default: false },
}, { timestamps: true }));
