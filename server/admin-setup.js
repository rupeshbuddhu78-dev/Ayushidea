// Takes the admin login from ADMIN_MOBILE and ADMIN_PASSWORD in the hosting settings.
// It is applied when those settings are new or changed, so a password changed in the admin panel stays.
import bcrypt from 'bcryptjs';
import { Admin } from './models/index.js';
import { mobile } from './lib/validate.js';
import { ADMIN_PASSWORD, ADMIN_MOBILE } from './config.js';

export async function adminFromSettings() {
  if (!ADMIN_PASSWORD) return;
  if (ADMIN_PASSWORD.length < 8 || Buffer.byteLength(ADMIN_PASSWORD) > 72) return console.error('ADMIN_PASSWORD was not used: it must have 8 to 72 characters');
  const number = mobile.safeParse(ADMIN_MOBILE);
  if (!number.success) return console.error('The admin login was not set: ADMIN_MOBILE must be a 10-digit mobile number');
  const a = await Admin.findOne({ key: 'owner' }).lean();
  if (a?.envHash && a.envMobile === number.data && await bcrypt.compare(ADMIN_PASSWORD, a.envHash)) return;
  const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 12), login = { mobile: number.data, passwordHash, envHash: passwordHash, envMobile: number.data };
  if (a) await Admin.updateOne({ _id: a._id }, { $set: login, $inc: { tokenVersion: 1 } }); // ends all old logins
  else await Admin.create({ key: 'owner', ...login });
  console.log('The admin login was set from the hosting settings');
}
