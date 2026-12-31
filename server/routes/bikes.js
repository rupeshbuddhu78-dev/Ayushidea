import { Router } from 'express';
import multer from 'multer';
import { Bike, Booking, CATEGORIES, HOLDS_BIKE } from '../models/index.js';
import { HttpError, bad, notFound } from '../lib/errors.js';
import { parse, bikeSchema, bikePatch, date, isId, like, pageOf, today } from '../lib/validate.js';
import { requireAdmin } from '../middleware/auth.js';
import { uploadPhoto, dropPhotos } from '../lib/cloudinary.js';

const r = Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 8 * 1024 * 1024, files: 8 } });
const SORT = { 'price-asc': { 'price.daily': 1 }, 'price-desc': { 'price.daily': -1 }, new: { createdAt: -1 }, cc: { engineCc: -1 } };

async function uniqueSlug(name, id) {
  const base = name.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'bike';
  for (let n = 1; ; n++) { const slug = n === 1 ? base : `${base}-${n}`, hit = await Bike.findOne({ slug }).select('_id').lean(); if (!hit || String(hit._id) === String(id)) return slug; }
}

r.get('/', async (req, res) => {
  const q = req.query, f = {}, { limit, page, skip } = pageOf(q, 12);
  if (q.q) f.$or = [{ name: like(q.q) }, { brand: like(q.q) }, { category: like(q.q) }];
  if (CATEGORIES.includes(q.category)) f.category = q.category;
  if (q.brand) f.brand = String(q.brand).slice(0, 60);
  if (q.featured === '1') f.featured = true;
  if (q.available === '1') f.available = true;
  if (Number(q.maxPrice) > 0) f['price.daily'] = { $lte: Number(q.maxPrice) };
  if (q.from && q.to) { // only bikes that are free on these days
    const from = parse(date, q.from), to = parse(date, q.to); if (to < from) throw bad('The return date is before the pickup date');
    const taken = await Booking.find({ status: { $in: HOLDS_BIKE }, from: { $lte: to }, to: { $gte: from } }).select('bike').lean();
    f.available = true; f._id = { $nin: taken.map((b) => b.bike) };
  }
  const [items, total, brands] = await Promise.all([Bike.find(f).sort(SORT[q.sort] || { featured: -1, createdAt: 1 }).skip(skip).limit(limit).lean(), Bike.countDocuments(f), Bike.distinct('brand')]);
  res.json({ items, total, page, pages: Math.max(1, Math.ceil(total / limit)), categories: CATEGORIES, brands: brands.sort() });
});
r.get('/:key', async (req, res) => {
  const k = req.params.key, bike = await Bike.findOne(isId(k) ? { _id: k } : { slug: k }).lean();
  if (!bike) throw notFound('Bike');
  const busy = await Booking.find({ bike: bike._id, status: { $in: HOLDS_BIKE }, to: { $gte: today() } }).select('from to -_id').sort({ from: 1 }).lean();
  res.json({ bike, busy: busy.map(({ from, to }) => ({ from, to })) });
});

r.post('/images', requireAdmin, upload.array('images', 8), async (req, res) => {
  if (!req.files?.length) throw bad('Choose a photo');
  const images = []; for (const f of req.files) images.push(await uploadPhoto(f.buffer));
  res.status(201).json({ images });
});
r.post('/', requireAdmin, async (req, res) => { const b = parse(bikeSchema, req.body); res.status(201).json({ bike: await Bike.create({ ...b, slug: await uniqueSlug(b.name) }) }); });
r.put('/:id', requireAdmin, async (req, res) => {
  const id = req.params.id, old = isId(id) && await Bike.findById(id).lean(); if (!old) throw notFound('Bike');
  const b = parse(bikeSchema, req.body);
  const bike = await Bike.findByIdAndUpdate(id, { $set: { ...b, demo: false, slug: old.name === b.name ? old.slug : await uniqueSlug(b.name, id) } }, { new: true });
  const kept = new Set(b.images.map((i) => i.publicId)); await dropPhotos(old.images.filter((i) => !kept.has(i.publicId)));
  res.json({ bike });
});
r.patch('/:id', requireAdmin, async (req, res) => {
  const bike = isId(req.params.id) && await Bike.findByIdAndUpdate(req.params.id, { $set: parse(bikePatch, req.body) }, { new: true });
  if (!bike) throw notFound('Bike'); res.json({ bike });
});
const inUse = (ids) => Booking.find({ bike: { $in: ids }, status: { $in: ['Pending', ...HOLDS_BIKE] } }).select('bike').lean();
r.delete('/demo', requireAdmin, async (req, res) => {
  const demo = await Bike.find({ demo: true }).select('_id').lean(), used = new Set((await inUse(demo.map((b) => b._id))).map((b) => String(b.bike)));
  const ids = demo.map((b) => b._id).filter((i) => !used.has(String(i)));
  await Bike.deleteMany({ _id: { $in: ids } }); res.json({ deleted: ids.length, kept: used.size });
});
r.delete('/:id', requireAdmin, async (req, res) => {
  const bike = isId(req.params.id) && await Bike.findById(req.params.id).lean(); if (!bike) throw notFound('Bike');
  if ((await inUse([bike._id])).length) throw new HttpError(409, 'This bike has open bookings. Finish or cancel them first, or mark the bike as unavailable');
  await Bike.deleteOne({ _id: bike._id }); await dropPhotos(bike.images); res.json({ ok: true });
});
export default r;
