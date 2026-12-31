import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Clock, Facebook, Instagram, Mail, MapPin, LogIn, Menu, MessageCircle, Phone, Twitter, User, X, Youtube } from 'lucide-react';
import { useSite } from '../lib/site.jsx';
import { useAccount } from '../lib/account.jsx';
import { useApi } from '../lib/api.js';
import { phoneText, telHref, waHref } from '../lib/format.js';

const LINKS = [['/', 'Home'], ['/bikes', 'All bikes'], ['/policies', 'Rules and policies'], ['/my-bookings', 'My bookings'], ['/about', 'About'], ['/contact', 'Contact']];
export const Logo = () => {
  const { site } = useSite();
  return <Link to="/" className="flex min-w-0 items-center gap-2.5">{site.logo ? <img src={site.logo} alt="" className="h-9 max-w-32 object-contain" /> : <img src="/icon.svg" alt="" className="size-8" />}<span className="truncate font-display text-2xl font-extrabold italic">{site.name}</span></Link>;
};
const SOCIAL = [['instagram', Instagram, 'Instagram'], ['facebook', Facebook, 'Facebook'], ['youtube', Youtube, 'YouTube'], ['x', Twitter, 'X']];

function Banner({ banner }) {
  if (!banner?.text) return null; const cls = 'block bg-hot px-5 py-2 text-center text-sm font-semibold text-ink';
  return !banner.link ? <p className={cls}>{banner.text}</p> : banner.link.startsWith('/') ? <Link to={banner.link} className={cls + ' hover:underline'}>{banner.text}</Link> : <a href={banner.link} className={cls + ' hover:underline'}>{banner.text}</a>;
}
export default function Layout() {
  const { site } = useSite(), { account, ready } = useAccount(), { data } = useApi('/policies'), [open, setOpen] = useState(false), at = useLocation();
  useEffect(() => { setOpen(false); if (at.hash) document.querySelector(at.hash)?.scrollIntoView(); else window.scrollTo({ top: 0, behavior: 'instant' }); }, [at.pathname, at.hash]);
  const nav = ({ isActive }) => `py-2 font-medium transition-colors hover:text-ember ${isActive ? 'text-hot' : 'text-zinc-200'}`;
  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:bg-hot focus:px-4 focus:py-2 focus:text-ink">Skip to content</a>
      <Banner banner={site.banner} />
      <header className="sticky top-0 z-40 border-b border-white/10 bg-ink/80 backdrop-blur-xl">
        <div className="wrap flex h-16 items-center justify-between gap-4">
          <Logo />
          <nav aria-label="Main" className="hidden items-center gap-6 lg:flex">{LINKS.map(([to, t]) => <NavLink key={to} to={to} end className={nav}>{t}</NavLink>)}</nav>
          <div className="flex items-center gap-2">
            {ready && (account ? <Link to="/my-bookings" className="btn btn-line btn-sm" aria-label={`Your account, ${account.name}`}><User className="size-4" /><span className="hidden max-w-28 truncate sm:inline">{account.name.split(' ')[0]}</span></Link> : <Link to="/login" className="btn btn-hot btn-sm"><LogIn className="size-4" />Log in</Link>)}
            {site.phone && <a href={telHref(site.phone)} aria-label="Call us" className="btn btn-line btn-sm hidden sm:inline-flex lg:hidden"><Phone className="size-4" /></a>}
            <button className="btn btn-line btn-sm lg:hidden" aria-expanded={open} aria-label="Menu" onClick={() => setOpen(!open)}>{open ? <X className="size-5" /> : <Menu className="size-5" />}</button>
          </div>
        </div>
        <AnimatePresence>{open && <motion.nav aria-label="Mobile" initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} transition={{ duration: 0.25 }} className="overflow-hidden border-t border-line lg:hidden"><div className="wrap flex flex-col py-3">{LINKS.map(([to, t]) => <NavLink key={to} to={to} end className={(s) => nav(s) + ' text-lg'}>{t}</NavLink>)}</div></motion.nav>}</AnimatePresence>
      </header>
      <main id="main" className="flex-1"><Outlet /></main>
      <footer className="mt-24 border-t border-line bg-panel">
        <div className="wrap grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.3fr_.8fr_1.6fr]">
          <div className="space-y-3 text-zinc-300"><Logo />
            {site.address && <p className="flex gap-2.5"><MapPin className="mt-1 size-4 shrink-0 text-hot" />{site.address}</p>}
            {site.hours && <p className="flex gap-2.5"><Clock className="mt-1 size-4 shrink-0 text-hot" />{site.hours}</p>}
            {site.phone && <p><a className="flex gap-2.5 hover:text-ember" href={telHref(site.phone)}><Phone className="mt-1 size-4 shrink-0 text-hot" />{phoneText(site.phone)}</a></p>}
            {site.email && <p><a className="flex gap-2.5 break-all hover:text-ember" href={`mailto:${site.email}`}><Mail className="mt-1 size-4 shrink-0 text-hot" />{site.email}</a></p>}
            <div className="flex gap-2 pt-1">{SOCIAL.filter(([k]) => site.social[k]).map(([k, I, t]) => <a key={k} href={site.social[k]} target="_blank" rel="noreferrer" aria-label={t} className="btn btn-line btn-sm px-2.5"><I className="size-4" /></a>)}</div>
          </div>
          <nav aria-label="Pages in footer"><h2 className="mb-4 text-xl font-bold">Pages</h2><ul className="space-y-1">{[...LINKS, ['/bike-rental-patna', 'Bike rental in Patna']].map(([to, t]) => <li key={to}><Link className="inline-block py-1 text-zinc-300 hover:text-ember" to={to}>{t}</Link></li>)}</ul></nav>
          <nav aria-label="Policies"><h2 className="mb-4 text-xl font-bold">Policies</h2><ul className="gap-x-8 sm:columns-2">{data?.policies?.map((p) => <li key={p.slug}><Link className="inline-block py-1 text-zinc-300 hover:text-ember" to={'/' + p.slug}>{p.title}</Link></li>)}</ul></nav>
        </div>
        <div className="border-t border-line"><p className="wrap py-5 text-sm text-mute">© {new Date().getFullYear()} {site.name}</p></div>
      </footer>
      {site.whatsapp && <a href={waHref(site.whatsapp, 'Hello, I want to rent a bike.')} target="_blank" rel="noreferrer" aria-label="Chat on WhatsApp" className="fixed bottom-5 right-5 z-30 grid size-14 place-items-center rounded-full bg-[#25d366] text-ink shadow-lg shadow-black/50 transition-transform hover:scale-105"><MessageCircle className="size-6" /></a>}
    </div>
  );
}
