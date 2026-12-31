// Website settings, policies, enquiries and customers.
import { Router } from 'express';
import { Customer, Enquiry, Policy, WebsiteSettings } from '../models/index.js';
import { notFound } from '../lib/errors.js';
import { parse, enquirySchema, isId, like, pageOf, policySchema, settingsSchema } from '../lib/validate.js';
import { requireAdmin } from '../middleware/auth.js';
import { enquiryLimit } from '../middleware/limits.js';
import { dropPhotos } from '../lib/cloudinary.js';
import { CLOUDINARY_ON } from '../config.js';

const plain = ({ _id, __v, key, demoAdded, createdAt, updatedAt, ...s }) => s;
export const settings = Router();
settings.get('/', async (req, res) => res.json({ settings: plain(await WebsiteSettings.findOne({ key: 'site' }).lean()) }));
settings.get('/storage', requireAdmin, (req, res) => res.json({ cloudinary: CLOUDINARY_ON }));
settings.put('/', requireAdmin, async (req, res) => {
  const b = parse(settingsSchema, req.body), old = await WebsiteSettings.findOne({ key: 'site' }).lean();
  const s = await WebsiteSettings.findOneAndUpdate({ key: 'site' }, { $set: b }, { new: true }).lean();
  const kept = new Set(b.heroImages.map((i) => i.publicId)); await dropPhotos((old.heroImages || []).filter((i) => !kept.has(i.publicId)));
  res.json({ settings: plain(s) });
});

export const policies = Router();
policies.get('/', async (req, res) => res.json({ policies: await Policy.find({}).select('slug title order').sort({ order: 1 }).lean() }));
policies.get('/:slug', async (req, res) => { const p = await Policy.findOne({ slug: req.params.slug }).lean(); if (!p) throw notFound('Page'); res.json({ policy: p }); });
policies.put('/:slug', requireAdmin, async (req, res) => { const p = await Policy.findOneAndUpdate({ slug: req.params.slug }, { $set: parse(policySchema, req.body) }, { new: true }).lean(); if (!p) throw notFound('Page'); res.json({ policy: p }); });

export const enquiries = Router();
enquiries.post('/', enquiryLimit, async (req, res) => { await Enquiry.create(parse(enquirySchema, req.body)); res.status(201).json({ ok: true }); });
enquiries.get('/', requireAdmin, async (req, res) => {
  const { limit, page, skip } = pageOf(req.query), [items, total] = await Promise.all([Enquiry.find({}).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(), Enquiry.countDocuments({})]);
  res.json({ items, total, page, pages: Math.max(1, Math.ceil(total / limit)) });
});
enquiries.patch('/:id', requireAdmin, async (req, res) => { const e = isId(req.params.id) && await Enquiry.findByIdAndUpdate(req.params.id, { $set: { read: req.body?.read === true } }, { new: true }).lean(); if (!e) throw notFound('Enquiry'); res.json({ enquiry: e }); });
enquiries.delete('/:id', requireAdmin, async (req, res) => { if (isId(req.params.id)) await Enquiry.deleteOne({ _id: req.params.id }); res.json({ ok: true }); });

export const users = Router();
users.get('/', requireAdmin, async (req, res) => {
  const f = {}, { limit, page, skip } = pageOf(req.query); if (req.query.q) { const x = like(req.query.q); f.$or = [{ name: x }, { mobile: x }, { email: x }]; }
  const [items, total] = await Promise.all([Customer.find(f).sort({ updatedAt: -1 }).skip(skip).limit(limit).lean(), Customer.countDocuments(f)]);
  res.json({ items, total, page, pages: Math.max(1, Math.ceil(total / limit)) });
});
