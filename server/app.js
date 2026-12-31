import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CLIENT_ORIGIN } from './config.js';
import { connect, dbReady } from './db.js';
import { HttpError } from './lib/errors.js';
import { robots, seoPage, sitemap } from './seo.js';
import { apiLimit } from './middleware/limits.js';
import account from './routes/account.js';
import auth from './routes/auth.js';
import bikes from './routes/bikes.js';
import bookings from './routes/bookings.js';
import dashboard from './routes/dashboard.js';
import { enquiries, policies, settings, users } from './routes/content.js';

const DIST = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'client', 'dist');
export const app = express();
app.set('trust proxy', 1);
app.disable('x-powered-by');
app.use(helmet({
  contentSecurityPolicy: { directives: {
    defaultSrc: ["'self'"], scriptSrc: ["'self'"], connectSrc: ["'self'"], imgSrc: ["'self'", 'data:', 'blob:', 'https:'],
    styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'], fontSrc: ["'self'", 'https://fonts.gstatic.com'],
    objectSrc: ["'none'"], baseUri: ["'none'"], frameAncestors: ["'self'"], formAction: ["'self'"],
  } },
  crossOriginEmbedderPolicy: false, crossOriginResourcePolicy: { policy: 'same-site' }, referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
}));
app.get('/healthz', (req, res) => res.json({ ok: true, database: dbReady() ? 'connected' : 'not connected' }));

const api = express.Router();
api.use(cors({ origin: CLIENT_ORIGIN.length ? CLIENT_ORIGIN : false, credentials: true }));
api.use((req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });
api.use(apiLimit, express.json({ limit: '300kb' }));
api.use(async (req, res, next) => { await connect(); next(); });
api.use('/auth', auth); api.use('/account', account); api.use('/bikes', bikes); api.use('/bookings', bookings); api.use('/users', users);
api.use('/enquiries', enquiries); api.use('/settings', settings); api.use('/policies', policies); api.use('/dashboard', dashboard);
api.use((req, res, next) => next(new HttpError(404, 'Not found')));
app.use('/api', api);

app.get('/robots.txt', robots);
app.get('/sitemap.xml', sitemap);
app.use('/assets', express.static(path.join(DIST, 'assets'), { immutable: true, maxAge: '1y', fallthrough: false }));
app.use(express.static(DIST, { index: false, maxAge: '1h' }));
app.use(async (req, res, next) => {
  const page = path.join(DIST, 'index.html');
  if (req.method !== 'GET' || !fs.existsSync(page)) return next(new HttpError(404, 'Not found'));
  const { html, status } = await seoPage(req, fs.readFileSync(page, 'utf8'));
  res.status(status).set('Cache-Control', 'no-cache').type('html').send(html);
});
// All errors end here. Only messages written for people are shown to them.
app.use((e, req, res, next) => {
  if (res.headersSent) return next(e);
  let { status, message } = e;
  if (e.code === 'LIMIT_FILE_SIZE') [status, message] = [413, 'A photo must be smaller than 8 MB'];
  else if (String(e.code).startsWith('LIMIT_')) [status, message] = [400, 'You can upload at most 8 photos at once'];
  else if (e.type === 'entity.parse.failed') [status, message] = [400, 'Invalid request'];
  else if (e.type === 'entity.too.large') [status, message] = [413, 'That is too much text'];
  else if (!(e instanceof HttpError)) { if (status === 404) message = 'Not found'; else { console.error(e); [status, message] = [500, 'Something went wrong on the server. Please try again']; } }
  res.status(status).json({ error: message });
});
