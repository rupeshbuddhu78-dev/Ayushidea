import { z } from 'zod';
import { CATEGORIES, STATUSES } from '../models/index.js';
import { bad } from './errors.js';

export function parse(schema, data) {
  const r = schema.safeParse(data ?? {});
  if (r.success) return r.data;
  const i = r.error.issues[0];
  throw bad(i.message === 'Required' ? `${i.path.join(' ')} is required` : i.message);
}
const text = (label, max = 200) => z.string({ required_error: `${label} is required` }).trim().min(1, `${label} is required`).max(max, `${label} is too long`);
const opt = (max = 300) => z.string().trim().max(max, 'One of the texts is too long').optional().default('');
const money = (label) => z.coerce.number({ invalid_type_error: `${label} must be a number` }).int(`${label} must be in whole rupees`).min(0, `${label} cannot be negative`).max(1e7, `${label} is too high`);
export const mobile = z.string({ required_error: 'Mobile number is required' }).transform((v) => v.replace(/\D/g, '').replace(/^(?:91|0)(?=\d{10}$)/, '')).refine((v) => /^[6-9]\d{9}$/.test(v), 'Enter a valid 10-digit mobile number');
const email = z.string().trim().max(120).email('Enter a valid email address');
export const date = z.string().regex(/^\d{4}-\d\d-\d\d$/, 'Choose a valid date').refine((v) => !Number.isNaN(Date.parse(v)) && new Date(v).toISOString().startsWith(v), 'Choose a valid date');
const link = z.string().trim().max(600).refine((v) => !v || /^https:\/\/[^\s"'<>]+$/.test(v), 'Links must start with https://');
const image = z.object({ url: link.refine((v) => v, 'A photo link is empty'), publicId: opt(), credit: opt() });
const lines = z.array(z.string().trim().max(300)).max(40).optional().default([]).transform((l) => l.filter(Boolean));

export const loginSchema = z.object({ username: text('Username', 60), password: z.string({ required_error: 'Password is required' }).min(1, 'Password is required').max(200) });
const newPassword = z.string({ required_error: 'Password is required' }).min(8, 'Password must have at least 8 characters').max(72, 'Password is too long');
export const setupSchema = z.object({ username: text('Username', 60), password: newPassword });
export const passwordSchema = z.object({ old: z.string().max(200), password: newPassword });
export const signupSchema = z.object({ name: text('Name', 80), mobile, email, password: newPassword });
export const customerLoginSchema = z.object({ mobile, password: z.string({ required_error: 'Password is required' }).min(1, 'Password is required').max(200) });
export const resetSchema = z.object({ password: newPassword });
export const bikeSchema = z.object({
  name: text('Bike name', 100), brand: text('Brand', 60), category: z.enum(CATEGORIES, { errorMap: () => ({ message: 'Select a category' }) }),
  modelYear: z.preprocess((v) => (v === '' || v == null ? null : Number(v)), z.number({ invalid_type_error: 'Model year is not valid' }).int().min(1950, 'Model year is not valid').max(2100, 'Model year is not valid').nullable()),
  description: opt(3000), images: z.array(image).max(12, 'A bike can have at most 12 photos').optional().default([]),
  engineCc: z.coerce.number({ invalid_type_error: 'Engine cc must be a number' }).min(0).max(5000).optional().default(0), mileage: z.coerce.number({ invalid_type_error: 'Mileage must be a number' }).min(0).max(500).optional().default(0),
  power: opt(40), gears: opt(40), fuel: opt(30), seats: z.coerce.number().int().min(1).max(3).optional().default(2),
  price: z.object({ daily: money('Daily price').min(1, 'Daily price is required'), weekly: money('Weekly price').optional().default(0), monthly: money('Monthly price').optional().default(0) }, { required_error: 'Daily price is required' }),
  deposit: money('Security deposit').optional().default(0), pickupLocation: opt(300), rules: lines, documents: lines,
  available: z.boolean().optional().default(true), featured: z.boolean().optional().default(false),
});
export const bikePatch = z.object({ available: z.boolean(), featured: z.boolean() }).partial();
export const bookingSchema = z.object({
  bikeId: text('Bike', 30), from: date, to: date,
  name: text('Name', 80), email, address: text('Address', 300),
  licence: z.string({ required_error: 'Driving licence number is required' }).trim().toUpperCase().regex(/^[A-Z0-9][A-Z0-9 /-]{7,19}$/, 'Enter a valid driving licence number'),
  agree: z.literal(true, { errorMap: () => ({ message: 'Please accept the rental terms' }) }),
});
export const statusSchema = z.object({ status: z.enum(STATUSES), note: opt(300) });
export const enquirySchema = z.object({ name: text('Name', 80), mobile, email: z.union([z.literal(''), email]).optional().default(''), message: text('Message', 1500) });
export const settingsSchema = z.object({
  name: text('Website name', 60), logo: link.optional().default(''), heroTitle: text('Hero heading', 120), heroText: opt(300), heroImages: z.array(image).max(6).optional().default([]),
  banner: z.object({ text: opt(160), link: z.string().trim().max(300).refine((v) => !v || /^(https:\/\/|\/(?!\/))[^\s"'<>]*$/.test(v), 'The banner link must start with https:// or /').optional().default('') }),
  phone: z.union([z.literal(''), mobile]), whatsapp: z.union([z.literal(''), mobile]), email: z.union([z.literal(''), email]), address: opt(300), hours: opt(120),
  social: z.object({ instagram: link, facebook: link, youtube: link, x: link }), about: opt(5000),
  faqs: z.array(z.object({ q: text('FAQ question', 200), a: text('FAQ answer', 1000) })).max(40), testimonials: z.array(z.object({ name: text('Reviewer name', 60), text: text('Review', 600) })).max(40),
});
export const policySchema = z.object({ title: text('Title', 120), body: opt(30000) });
export const isId = (v) => /^[0-9a-f]{24}$/i.test(v || '');
export const pageOf = (q, size = 20, max = 60) => { const limit = Math.min(max, Math.max(1, Number(q.limit) || size)), page = Math.max(1, Math.floor(Number(q.page)) || 1); return { limit, page, skip: (page - 1) * limit }; };
export const like = (v) => new RegExp(String(v).trim().slice(0, 60).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
export const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());
