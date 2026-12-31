import { Schema, model } from 'mongoose';
export const WebsiteSettings = model('WebsiteSettings', new Schema({
  key: { type: String, default: 'site', unique: true },
  name: String, logo: { type: String, default: '' },
  heroTitle: String, heroText: String,
  heroImages: [{ _id: false, url: String, publicId: String, credit: String }],
  banner: { text: { type: String, default: '' }, link: { type: String, default: '' } },
  phone: { type: String, default: '' }, whatsapp: { type: String, default: '' }, email: { type: String, default: '' }, address: { type: String, default: '' }, hours: { type: String, default: '' },
  social: { instagram: { type: String, default: '' }, facebook: { type: String, default: '' }, youtube: { type: String, default: '' }, x: { type: String, default: '' } },
  about: { type: String, default: '' },
  faqs: [{ _id: false, q: String, a: String }],
  testimonials: [{ _id: false, name: String, text: String }],
  patnaAdded: { type: Boolean, default: false },
  demoAdded: { type: Boolean, default: false },
}, { timestamps: true }));
