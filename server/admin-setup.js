// Takes the admin login from ADMIN_USERNAME and ADMIN_PASSWORD in the hosting settings.
// It is applied when those settings are new or changed, so a password changed in the admin panel stays.
import bcrypt from 'bcryptjs';
import { Admin } from './models/index.js';
import { ADMIN_PASSWORD, ADMIN_USERNAME } from './config.js';

export async function adminFromSettings() {
  if (!ADMIN_PASSWORD) return;
  if (ADMIN_PASSWORD.length < 8 || Buffer.byteLength(ADMIN_PASSWORD) > 72) return console.error('ADMIN_PASSWORD was not used: it must have 8 to 72 characters');
  const a = await Admin.findOne({ key: 'owner' }).lean();
  if (a?.envHash && a.envUsername === ADMIN_USERNAME && await bcrypt.compare(ADMIN_PASSWORD, a.envHash)) return;
  const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 12), login = { username: ADMIN_USERNAME, passwordHash, envHash: passwordHash, envUsername: ADMIN_USERNAME };
  if (a) await Admin.updateOne({ _id: a._id }, { $set: login, $inc: { tokenVersion: 1 } }); // ends all old logins
  else await Admin.create({ key: 'owner', ...login });
  console.log('The admin login was set from the hosting settings');
}
