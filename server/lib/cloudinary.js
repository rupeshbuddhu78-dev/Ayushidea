// Uploads bike photos to Cloudinary through its REST API.
import crypto from 'node:crypto';
import { CLOUDINARY, CLOUDINARY_ON } from '../config.js';
import { HttpError } from './errors.js';

const FOLDER = 'bike-rental';
async function call(action, params) {
  if (!CLOUDINARY_ON) throw new HttpError(503, 'Photo upload is not set up: add the three CLOUDINARY settings in the hosting settings, or paste a photo link instead');
  const body = new FormData();
  for (const [k, v] of Object.entries(params)) body.append(k, v);
  let r, d = {};
  try {
    r = await fetch(`https://api.cloudinary.com/v1_1/${encodeURIComponent(CLOUDINARY.name)}/image/${action}`, {
      method: 'POST', body, signal: AbortSignal.timeout(60000),
      headers: { Authorization: 'Basic ' + Buffer.from(`${CLOUDINARY.key}:${CLOUDINARY.secret}`).toString('base64') },
    });
    d = await r.json();
  } catch (e) { d = { error: { message: e.message } }; }
  if (!r?.ok || d.error) {
    console.error(`Cloudinary ${action} failed:`, r?.status, d.error?.message);
    throw new HttpError(502, r?.status === 401 ? 'Cloudinary refused the login. Check the CLOUDINARY settings' : 'The photo could not be uploaded. Please try again');
  }
  return d;
}
// Goes by the file's first bytes, never by its name.
function kind(b) {
  if (b.length < 12) return null;
  const s = (a, z) => b.toString('latin1', a, z);
  if (b[0] === 0xff && b[1] === 0xd8) return 'image/jpeg';
  if (s(1, 4) === 'PNG') return 'image/png';
  if (s(0, 4) === 'RIFF' && s(8, 12) === 'WEBP') return 'image/webp';
  if (s(0, 4) === 'GIF8') return 'image/gif';
  if (s(4, 8) === 'ftyp') return /avi[fs]/.test(s(8, 40)) ? 'image/avif' : /hei|hev|mif1|msf1/.test(s(8, 40)) ? 'image/heic' : null;
  return null;
}
export async function uploadPhoto(buffer) {
  const type = kind(buffer);
  if (!type) throw new HttpError(400, 'Only photos can be uploaded (JPG, PNG, WEBP, AVIF, HEIC or GIF)');
  const d = await call('upload', { file: new Blob([buffer], { type }), public_id: `${FOLDER}/${crypto.randomBytes(12).toString('hex')}`, ...(type === 'image/heic' && { format: 'jpg' }) });
  return { url: d.secure_url, publicId: d.public_id, credit: '' };
}
// Removes photos that are no longer used. A failure only leaves a file behind, so it is logged and ignored.
export const dropPhotos = (images) => Promise.allSettled(images.filter((i) => i.publicId?.startsWith(FOLDER + '/')).map((i) => call('destroy', { public_id: i.publicId, invalidate: 'true' })));
