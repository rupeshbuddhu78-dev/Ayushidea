import { Schema, model } from 'mongoose';
export const Admin = model('Admin', new Schema({
  key: { type: String, default: 'owner', unique: true }, // one owner account: a second setup is refused
  username: { type: String, required: true, trim: true },
  passwordHash: { type: String, required: true },
  envHash: { type: String, default: '' }, // the ADMIN_PASSWORD that was last taken over from the hosting settings
  envUsername: { type: String, default: '' },
  tokenVersion: { type: Number, default: 0 }, // raised on a password change, which ends all logins
}, { timestamps: true }));
