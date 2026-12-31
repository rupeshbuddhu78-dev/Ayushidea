import jwt from 'jsonwebtoken';
import { JWT_SECRET, PROD } from '../config.js';
import { Admin, Customer } from '../models/index.js';
import { HttpError } from '../lib/errors.js';

const options = { httpOnly: true, sameSite: 'strict', secure: PROD, path: '/' };

// One kind of login: its own cookie and its own collection, so a customer can never pass as the admin.
function logins({ cookie, kind, days, Model }) {
  const signIn = (res, user) => res.cookie(cookie, jwt.sign({ sub: String(user._id), v: user.tokenVersion || 0, kind }, JWT_SECRET, { expiresIn: `${days}d`, algorithm: 'HS256' }), { ...options, maxAge: days * 864e5 });
  const signOut = (res) => res.clearCookie(cookie, options);
  const current = async (req) => {
    const token = new RegExp(`(?:^|;\\s*)${cookie}=([^;]+)`).exec(req.headers.cookie || '')?.[1];
    if (!token) return null;
    let data; try { data = jwt.verify(decodeURIComponent(token), JWT_SECRET, { algorithms: ['HS256'] }); } catch { return null; }
    if (data.kind !== kind) return null;
    const user = await Model.findById(data.sub);
    return user && user.passwordHash && (user.tokenVersion || 0) === data.v ? user : null;
  };
  return { signIn, signOut, current };
}
export const adminLogin = logins({ cookie: 'admin_token', kind: 'admin', days: 7, Model: Admin });
export const customerLogin = logins({ cookie: 'customer_token', kind: 'customer', days: 30, Model: Customer });

export async function requireAdmin(req, res, next) {
  req.admin = await adminLogin.current(req);
  if (!req.admin) throw new HttpError(401, 'Please log in first');
  next();
}
export async function requireCustomer(req, res, next) {
  req.customer = await customerLogin.current(req);
  if (!req.customer) throw new HttpError(401, 'Please log in to your account first');
  next();
}
