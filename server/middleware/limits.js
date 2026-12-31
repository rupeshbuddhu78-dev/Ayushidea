import rateLimit from 'express-rate-limit';
import { ON_RENDER } from '../config.js';

const make = (minutes, max, message = 'Too many attempts. Please try again later') => rateLimit({
  windowMs: minutes * 60000, max, standardHeaders: true, legacyHeaders: false,
  keyGenerator: (req) => (ON_RENDER && req.headers['cf-connecting-ip']) || req.ip,
  handler: (req, res) => res.status(429).json({ error: message }),
});
export const apiLimit = make(1, 300);
export const loginLimit = make(15, 10);
export const bookingLimit = make(60, 15, 'Too many bookings from here. Please call us instead');
export const accountLimit = make(15, 20);
export const enquiryLimit = make(60, 10);
