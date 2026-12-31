import { Router } from 'express';
import { Bike, Booking, Enquiry } from '../models/index.js';
import { requireAdmin } from '../middleware/auth.js';
import { today } from '../lib/validate.js';

const r = Router(), EARNS = ['Confirmed', 'Active', 'Completed'];
r.get('/', requireAdmin, async (req, res) => {
  const now = today(), months = []; // nine months up to now and the next three
  for (let i = 8; i >= -3; i--) { const t = Number(now.slice(0, 4)) * 12 + Number(now.slice(5, 7)) - 1 - i; months.push(`${Math.floor(t / 12)}-${String(t % 12 + 1).padStart(2, '0')}`); }
  const [bikes, available, bookings, recent, unread] = await Promise.all([Bike.countDocuments({}), Bike.countDocuments({ available: true }), Booking.find({}).select('status total from').lean(), Booking.find({}).sort({ createdAt: -1 }).limit(6).lean(), Enquiry.countDocuments({ read: false })]);
  const by = (s) => bookings.filter((b) => b.status === s).length, earned = bookings.filter((b) => EARNS.includes(b.status)), sum = (l) => l.reduce((t, b) => t + b.total, 0);
  res.json({
    bikes, available, unavailable: bikes - available, bookings: bookings.length, pending: by('Pending'), confirmed: by('Confirmed'), active: by('Active'), unread,
    revenue: sum(earned), revenueMonth: sum(earned.filter((b) => b.from.startsWith(now.slice(0, 7)))),
    monthly: months.map((m) => { const l = earned.filter((b) => b.from.startsWith(m)); return { month: m, revenue: sum(l), bookings: l.length }; }), recent,
  });
});
export default r;
