import jwt from 'jsonwebtoken';
import { JWT_SECRET, PROD } from '../config.js';
import { Admin } from '../models/index.js';
import { HttpError } from '../lib/errors.js';

const NAME = 'admin_token', DAYS = 7;
const cookie = { httpOnly: true, sameSite: 'strict', secure: PROD, path: '/' };
export const signIn = (res, admin) => res.cookie(NAME, jwt.sign({ sub: String(admin._id), v: admin.tokenVersion }, JWT_SECRET, { expiresIn: `${DAYS}d`, algorithm: 'HS256' }), { ...cookie, maxAge: DAYS * 864e5 });
export const signOut = (res) => res.clearCookie(NAME, cookie);

export async function currentAdmin(req) {
  const token = new RegExp(`(?:^|;\\s*)${NAME}=([^;]+)`).exec(req.headers.cookie || '')?.[1];
  if (!token) return null;
  let data; try { data = jwt.verify(decodeURIComponent(token), JWT_SECRET, { algorithms: ['HS256'] }); } catch { return null; }
  const admin = await Admin.findById(data.sub);
  return admin && admin.tokenVersion === data.v ? admin : null;
}
export async function requireAdmin(req, res, next) {
  req.admin = await currentAdmin(req);
  if (!req.admin) throw new HttpError(401, 'Please log in first');
  next();
}
