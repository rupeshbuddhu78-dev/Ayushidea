import { Schema, model } from 'mongoose';
export const Policy = model('Policy', new Schema({
  slug: { type: String, required: true, unique: true },
  title: { type: String, required: true },
  body: { type: String, default: '' },
  order: { type: Number, default: 0 },
}, { timestamps: true }));
