// What search engines read: title, description, address of the page, business details, robots.txt and sitemap.xml.
import { Bike, Policy, WebsiteSettings } from './models/index.js';
import { connect } from './db.js';
import { HttpError } from './lib/errors.js';
import { SITE_URL } from './config.js';
import { AREAS } from '../shared/patna.js';
import { bikeTitle, TITLES } from '../shared/seo.js';

const DESCRIPTIONS = {
  '/': 'Rent a bike or scooter in Patna by the day, week or month. See the full price, deposit and free dates before you book. Boring Road, Kankarbagh, Bailey Road, Danapur and all of Patna.',
  '/bikes': 'Compare bikes and scooters on rent in Patna. Day, week and month prices, refundable deposit and free dates for each bike.',
  '/bike-rental-patna': 'Bike on rent for all areas of Patna: Boring Road, Kankarbagh, Patna Junction, Bailey Road, Danapur, Patliputra, Patna City and more.',
  '/policies': 'Rules for renting a bike in Patna: damage, deposit, fuel, helmet, late return, documents and cancellation.',
  '/about': 'Who we are and how our bike rental in Patna works.',
  '/contact': 'Call or send a message to rent a bike in Patna. Ask about a bike, your dates or a weekly or monthly rental.',
};
const PRIVATE = /^\/(admin|booking|booking-success|my-bookings|login|signup)(\/|$)/;
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const short = (s) => { const t = String(s || '').replace(/[#*\s-]+/g, ' ').trim(); return t.length <= 155 ? t : t.slice(0, 155).replace(/\s\S*$/, '') + '...'; };
const origin = (req) => SITE_URL || `${req.protocol}://${req.get('host')}`;

function business(s, base) {
  return {
    '@context': 'https://schema.org', '@type': 'AutoRental', '@id': base + '/#business', name: s.name, url: base + '/', description: DESCRIPTIONS['/'],
    ...(s.phone && { telephone: '+91' + s.phone }), ...(s.email && { email: s.email }), ...(s.logo && { logo: s.logo }), ...(s.heroImages?.[0] && { image: s.heroImages[0].url }),
    address: { '@type': 'PostalAddress', ...(s.address && !/^patna,? bihar$/i.test(s.address) && { streetAddress: s.address }), addressLocality: 'Patna', addressRegion: 'Bihar', addressCountry: 'IN' },
    areaServed: [{ '@type': 'City', name: 'Patna' }, ...AREAS.map((a) => ({ '@type': 'Place', name: `${a.name}, Patna` }))],
    sameAs: Object.values(s.social || {}).filter(Boolean),
  };
}
// Everything the page needs in <head>, and 404 for addresses that do not exist.
async function describe(path) {
  if (PRIVATE.test(path)) return { title: 'Bike rental', hidden: true };
  await connect();
  const s = await WebsiteSettings.findOne({ key: 'site' }).lean(), page = (title, description, more) => ({ title: `${title} | ${s.name}`, description, s, image: s.heroImages?.[0]?.url, ...more });
  if (TITLES[path]) return page(TITLES[path], DESCRIPTIONS[path]);
  const slug = path.startsWith('/bikes/') ? path.slice(7) : path.slice(1);
  if (slug && !slug.includes('/')) {
    if (path.startsWith('/bikes/')) {
      const b = await Bike.findOne({ slug }).lean();
      if (b) return page(bikeTitle(b.name), short(`${b.name} on rent in Patna from Rs ${b.price.daily} a day. ${b.description}`), { image: b.images?.[0]?.url, hidden: b.demo }); // example bikes stay out of search results
    } else {
      const p = await Policy.findOne({ slug }).lean();
      if (p) return page(p.title, short(p.body));
    }
  }
  return page('Page not found', '', { hidden: true, status: 404 });
}
export async function seoPage(req, html) {
  let path; try { path = decodeURI(req.path).replace(/(.)\/+$/, '$1'); } catch { throw new HttpError(404, 'Not found'); }
  let d; try { d = await describe(path); } catch { return { html, status: 200 }; } // no database: the page itself shows the problem
  const base = origin(req), url = base + (path === '/' ? '/' : encodeURI(path));
  const tags = [
    `<title>${esc(d.title)}</title>`, d.description && `<meta name="description" content="${esc(d.description)}">`,
    d.hidden ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${esc(url)}">`,
    !d.hidden && `<meta property="og:type" content="website"><meta property="og:locale" content="en_IN"><meta property="og:site_name" content="${esc(d.s.name)}"><meta property="og:title" content="${esc(d.title)}"><meta property="og:description" content="${esc(d.description)}"><meta property="og:url" content="${esc(url)}">`,
    !d.hidden && d.image && `<meta property="og:image" content="${esc(d.image)}"><meta name="twitter:card" content="summary_large_image">`,
    ['/', '/contact', '/bike-rental-patna'].includes(path) && d.s && `<script type="application/ld+json">${JSON.stringify(business(d.s, base)).replace(/</g, '\\u003c')}</script>`,
  ].filter(Boolean).join('\n  ');
  return { status: d.status || 200, html: html.replace(/\s*<meta name="description"[^>]*>/, '').replace(/<title>[^<]*<\/title>/, () => tags) };
}
export const robots = (req, res) => res.type('text/plain').send(`User-agent: *\nDisallow: /admin\n\nSitemap: ${origin(req)}/sitemap.xml\n`);
export async function sitemap(req, res) {
  await connect();
  const base = origin(req), [bikes, policies] = await Promise.all([Bike.find({ demo: { $ne: true } }).select('slug updatedAt').lean(), Policy.find({}).select('slug updatedAt').lean()]);
  const row = (path, at) => `<url><loc>${esc(base + path)}</loc>${at ? `<lastmod>${new Date(at).toISOString().slice(0, 10)}</lastmod>` : ''}</url>`;
  res.type('application/xml').send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[...Object.keys(TITLES).map((p) => row(p)), ...bikes.map((b) => row('/bikes/' + b.slug, b.updatedAt)), ...policies.map((p) => row('/' + p.slug, p.updatedAt))].join('\n')}\n</urlset>\n`);
}
