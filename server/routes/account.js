// Customer accounts: sign up, log in, own bookings.
import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { Booking, Customer } from '../models/index.js';
import { HttpError, bad } from '../lib/errors.js';
import { parse, signupSchema, customerLoginSchema, pageOf, passwordSchema } from '../lib/validate.js';
import { customerLogin, requireCustomer } from '../middleware/auth.js';
import { accountLimit } from '../middleware/limits.js';
import { forCustomer } from '../lib/booking-view.js';

const r = Router(), ROUNDS = 12, DUMMY = bcrypt.hashSync('no such account', ROUNDS);
const view = ({ name, mobile, email, address, licence }) => ({ name, mobile, email, address: address || '', licence: licence || '' });
const taken = () => new HttpError(409, 'An account with this mobile number already exists. Please log in');

r.get('/me', async (req, res) => { const c = await customerLogin.current(req); res.json({ account: c ? view(c) : null }); });
r.post('/signup', accountLimit, async (req, res) => {
  const b = parse(signupSchema, req.body), old = await Customer.findOne({ mobile: b.mobile }).lean();
  if (old?.passwordHash) throw taken();
  const data = { name: b.name, email: b.email, passwordHash: await bcrypt.hash(b.password, ROUNDS) };
  let c;
  if (old) { // booked before accounts existed: nothing stored back then is shown to whoever signs up now
    c = await Customer.findOneAndUpdate({ _id: old._id, passwordHash: { $in: [null, ''] } }, { $set: { ...data, address: '', licence: '' } }, { new: true });
    if (!c) throw taken();
  } else try { c = await Customer.create({ ...data, mobile: b.mobile }); } catch (e) { if (e.code === 11000) throw taken(); throw e; }
  customerLogin.signIn(res, c); res.status(201).json({ account: view(c) });
});
r.post('/login', accountLimit, async (req, res) => {
  const b = parse(customerLoginSchema, req.body), c = await Customer.findOne({ mobile: b.mobile });
  const ok = await bcrypt.compare(b.password, c?.passwordHash || DUMMY); // same work whether or not the account exists
  if (!c?.passwordHash || !ok) throw new HttpError(401, 'Wrong mobile number or password');
  customerLogin.signIn(res, c); res.json({ account: view(c) });
});
r.post('/logout', (req, res) => { customerLogin.signOut(res); res.json({ ok: true }); });
r.post('/password', accountLimit, requireCustomer, async (req, res) => {
  const b = parse(passwordSchema, req.body), c = req.customer;
  if (!await bcrypt.compare(b.old, c.passwordHash)) throw bad('The old password is wrong');
  c.passwordHash = await bcrypt.hash(b.password, ROUNDS); c.tokenVersion = (c.tokenVersion || 0) + 1;
  await c.save(); customerLogin.signIn(res, c); res.json({ ok: true });
});
r.get('/bookings', requireCustomer, async (req, res) => {
  const f = { account: req.customer._id }, { limit, page, skip } = pageOf(req.query, 10);
  const [items, total] = await Promise.all([Booking.find(f).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(), Booking.countDocuments(f)]);
  res.json({ items: items.map(forCustomer), total, page, pages: Math.max(1, Math.ceil(total / limit)) });
});
export default r;
