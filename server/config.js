import crypto from 'node:crypto';

const env = (k) => (process.env[k] || '').trim();
export const PORT = Number(env('PORT')) || 5000;
export const ON_RENDER = !!process.env.RENDER;
export const PROD = env('NODE_ENV') === 'production' || ON_RENDER;
export const MONGODB_URI = env('MONGODB_URI').replace('YOUR_PASSWORD', () => encodeURIComponent(env('MONGODB_PASSWORD')) || 'YOUR_PASSWORD');
export const DB_NAME = env('DB_NAME') || 'bikerental';
// The public address, for search engines. Render fills in its own; set SITE_URL when you use your own domain.
export const SITE_URL = (env('SITE_URL') || env('RENDER_EXTERNAL_URL')).replace(/\/+$/, '');
export const ADMIN_MOBILE = env('ADMIN_MOBILE');
export const ADMIN_PASSWORD = env('ADMIN_PASSWORD');
export const CLIENT_ORIGIN = env('CLIENT_ORIGIN').split(',').map((s) => s.trim()).filter(Boolean);
export const CLOUDINARY = { name: env('CLOUDINARY_CLOUD_NAME'), key: env('CLOUDINARY_API_KEY'), secret: env('CLOUDINARY_API_SECRET') };
export const CLOUDINARY_ON = !!(CLOUDINARY.name && CLOUDINARY.key && CLOUDINARY.secret);

if (!env('JWT_SECRET')) console.warn('JWT_SECRET is not set: admins are logged out whenever the server restarts');
export const JWT_SECRET = env('JWT_SECRET') || crypto.randomBytes(32).toString('hex');
