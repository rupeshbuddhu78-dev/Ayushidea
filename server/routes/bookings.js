import { Router } from 'express';
import crypto from 'node:crypto';
import { Bike, Booking, Customer, HOLDS_BIKE, NEXT, STATUSES } from '../models/index.js';
import { HttpError, bad, notFound } from '../lib/errors.js';
import { parse, bookingSchema, lookupSchema, statusSchema, isId, like, pageOf, today } from '../lib/validate.js';
import { quote, rentalDays, DAY } from '../../shared/pricing.js';
import { requireAdmin } from '../middleware/auth.js';
import { bookingLimit, lookupLimit } from '../middleware/limits.js';

const r = Router();
// Changes that depend on a bike's calendar run one after another, so two confirmations can never cross.
const queues = new Map();
function inTurn(key, job) {
  const run = (queues.get(key) || Promise.resolve()).catch(() => {}).then(job);
  queues.set(key, run); run.catch(() => {}).finally(() => { if (queues.get(key) === run) queues.delete(key); });
  return run;
}
const clash = (bike, from, to, except) => Booking.findOne({ bike, status: { $in: HOLDS_BIKE }, from: { $lte: to }, to: { $gte: from }, ...(except && { _id: { $ne: except } }) }).lean();
const LETTERS = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
const newId = () => 'BK' + Array.from(crypto.randomBytes(8), (b) => LETTERS[b % LETTERS.length]).join('');
const forCustomer = ({ bookingId, bikeName, bikeSlug, bikeImage, pickupLocation, from, to, days, parts, total, deposit, status, note, createdAt, customer }) => ({ bookingId, bikeName, bikeSlug, bikeImage, pickupLocation, from, to, days, parts, total, deposit, status, note, createdAt, name: customer.name });

r.post('/', bookingLimit, async (req, res) => {
  const b = parse(bookingSchema, req.body), now = today();
  if (b.from < now) throw bad('The pickup date is in the past');
  if (b.to < b.from) throw bad('The return date is before the pickup date');
  if (Date.parse(b.from) - Date.parse(now) > 365 * DAY) throw bad('Bookings open one year ahead');
  const days = rentalDays(b.from, b.to); if (days > 180) throw bad('For more than 180 days please call us');
  const bike = isId(b.bikeId) && await Bike.findById(b.bikeId).lean(); if (!bike) throw notFound('Bike');
  if (!bike.available) throw new HttpError(409, 'This bike is not available right now');
  if (await clash(bike._id, b.from, b.to)) throw new HttpError(409, 'This bike is already booked on some of these days. Please choose other dates');
  const price = quote(bike.price, days), customer = { name: b.name, mobile: b.mobile, email: b.email, address: b.address, licence: b.licence };
  const booking = await Booking.create({ bookingId: newId(), bike: bike._id, bikeName: bike.name, bikeSlug: bike.slug, bikeImage: bike.images[0]?.url || '', pickupLocation: bike.pickupLocation, customer, from: b.from, to: b.to, days, parts: price.parts, total: price.total, deposit: bike.deposit });
  await Customer.updateOne({ mobile: b.mobile }, { $set: customer, $inc: { bookings: 1 } }, { upsert: true });
  res.status(201).json({ booking: forCustomer(booking) });
});
// Customers have no password: the booking ID together with the mobile number opens a booking.
r.post('/lookup', lookupLimit, async (req, res) => {
  const b = parse(lookupSchema, req.body), hit = await Booking.findOne({ bookingId: b.bookingId, 'customer.mobile': b.mobile }).lean();
  if (!hit) throw new HttpError(404, 'No booking matches this ID and mobile number'); res.json({ booking: forCustomer(hit) });
});

r.get('/', requireAdmin, async (req, res) => {
  const f = {}, { limit, page, skip } = pageOf(req.query);
  if (STATUSES.includes(req.query.status)) f.status = req.query.status;
  if (req.query.q) { const x = like(req.query.q); f.$or = [{ bookingId: x }, { bikeName: x }, { 'customer.name': x }, { 'customer.mobile': x }]; }
  const [items, total] = await Promise.all([Booking.find(f).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(), Booking.countDocuments(f)]);
  res.json({ items: items.map((b) => ({ ...b, next: NEXT[b.status] })), total, page, pages: Math.max(1, Math.ceil(total / limit)) });
});
r.patch('/:id/status', requireAdmin, async (req, res) => {
  const { status, note } = parse(statusSchema, req.body), first = isId(req.params.id) && await Booking.findById(req.params.id).lean(); if (!first) throw notFound('Booking');
  const booking = await inTurn(String(first.bike), async () => {
    const b = await Booking.findById(first._id).lean();
    if (!NEXT[b.status].includes(status)) throw new HttpError(409, `A booking that is ${b.status.toLowerCase()} cannot become ${status.toLowerCase()}`);
    if (status === 'Confirmed') { const c = await clash(b.bike, b.from, b.to, b._id); if (c) throw new HttpError(409, `Booking ${c.bookingId} already holds this bike from ${c.from} to ${c.to}`); }
    return Booking.findOneAndUpdate({ _id: b._id, status: b.status }, { $set: { status, ...(note && { note }) } }, { new: true }).lean();
  });
  if (!booking) throw new HttpError(409, 'This booking was just changed. Please try again');
  res.json({ booking: { ...booking, next: NEXT[booking.status] } });
});
export default r;
