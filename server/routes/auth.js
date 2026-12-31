import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { Admin } from '../models/index.js';
import { HttpError, bad } from '../lib/errors.js';
import { parse, loginSchema, setupSchema, passwordSchema } from '../lib/validate.js';
import { adminLogin, requireAdmin } from '../middleware/auth.js';
import { loginLimit } from '../middleware/limits.js';

const r = Router(), ROUNDS = 12;
r.get('/me', async (req, res) => { const a = await adminLogin.current(req); res.json({ admin: a ? { username: a.username } : null, setup: !a && !(await Admin.countDocuments()) }); });
// The first visitor creates the owner account. After that this is closed for good.
r.post('/setup', loginLimit, async (req, res) => {
  const b = parse(setupSchema, req.body);
  if (await Admin.countDocuments()) throw new HttpError(409, 'An admin account already exists');
  let a;
  try { a = await Admin.create({ key: 'owner', username: b.username, passwordHash: await bcrypt.hash(b.password, ROUNDS) }); } catch (e) { if (e.code === 11000) throw new HttpError(409, 'An admin account already exists'); throw e; }
  adminLogin.signIn(res, a); res.status(201).json({ admin: { username: a.username } });
});
const DUMMY = bcrypt.hashSync('no such account', ROUNDS);
r.post('/login', loginLimit, async (req, res) => {
  const b = parse(loginSchema, req.body), a = await Admin.findOne({ username: b.username });
  const ok = await bcrypt.compare(b.password, a?.passwordHash || DUMMY); // same work whether or not the name exists
  if (!a || !ok) throw new HttpError(401, 'Wrong username or password');
  adminLogin.signIn(res, a); res.json({ admin: { username: a.username } });
});
r.post('/logout', (req, res) => { adminLogin.signOut(res); res.json({ ok: true }); });
r.post('/password', loginLimit, requireAdmin, async (req, res) => {
  const b = parse(passwordSchema, req.body);
  if (!await bcrypt.compare(b.old, req.admin.passwordHash)) throw bad('The old password is wrong');
  req.admin.passwordHash = await bcrypt.hash(b.password, ROUNDS); req.admin.tokenVersion += 1;
  await req.admin.save(); adminLogin.signIn(res, req.admin); res.json({ ok: true });
});
export default r;
