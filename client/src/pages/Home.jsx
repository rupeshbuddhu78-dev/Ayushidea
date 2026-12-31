import { TITLES } from '../../../shared/seo.js';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, ChevronDown, Search } from 'lucide-react';
import { query, useApi } from '../lib/api.js';
import { useSite, useTitle } from '../lib/site.jsx';
import { addDays, inr, PLANS, today } from '../lib/format.js';
import BikeCard, { CardGhosts, CardGrid } from '../components/BikeCard.jsx';
import { AreaLinks } from './Patna.jsx';
import ContactBlock from '../components/ContactBlock.jsx';
import { Empty, Photo, Problem, Reveal, Toggle } from '../components/ui.jsx';

function SearchBar() {
  const go = useNavigate(), [f, set] = useState({ q: '', from: '', to: '' }), on = (k) => (e) => set({ ...f, [k]: e.target.value, ...(k === 'from' && f.to && f.to < e.target.value && { to: e.target.value }) });
  const cell = 'min-h-12 w-full rounded-lg bg-white/8 px-3 text-white placeholder:text-zinc-300 focus:outline-2 focus:outline-hot';
  return <form role="search" onSubmit={(e) => { e.preventDefault(); go('/bikes' + query(f.from ? { ...f, to: f.to || f.from } : { q: f.q })); }} className="glass grid max-w-4xl grid-cols-[1fr_auto] gap-2 rounded-xl p-2.5 md:grid-cols-[1.5fr_1fr_1fr_auto]">
    <label><span className="mb-1 block px-1 text-xs text-zinc-300">Bike or brand</span><input className={cell} value={f.q} onChange={on('q')} placeholder="Try Himalayan or KTM" /></label>
    <label className="hidden md:block"><span className="mb-1 block px-1 text-xs text-zinc-300">Pickup</span><input type="date" className={cell} value={f.from} min={today()} max={addDays(today(), 365)} onChange={on('from')} /></label>
    <label className="hidden md:block"><span className="mb-1 block px-1 text-xs text-zinc-300">Return</span><input type="date" className={cell} value={f.to} min={f.from || today()} onChange={on('to')} /></label>
    <button className="btn btn-hot min-h-12 self-end"><Search className="size-5" />Find<span className="-ml-1 hidden md:inline"> bikes</span></button>
  </form>;
}
function Collection() {
  const [plan, setPlan] = useState('daily'), [category, setCategory] = useState(''), { data, error, loading, reload } = useApi('/bikes' + query({ category, limit: 12 }));
  return <section id="collection" aria-labelledby="col" className="wrap pt-7">
    <div className="mb-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-3"><h2 id="col" className="h2">Our bikes</h2><Toggle label="Show price per" options={PLANS} value={plan} onChange={setPlan} /></div>
    <div className="-mx-5 mb-5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none]">{['', ...(data?.categories || ['Sports', 'Cruiser', 'Scooter', 'Adventure', 'Premium'])].map((c) => <button key={c} aria-pressed={c === category} onClick={() => setCategory(c)} className={`min-h-10 shrink-0 rounded-lg border px-4 font-medium transition-colors ${c === category ? 'border-hot bg-hot text-ink' : 'border-line bg-panel text-zinc-200 hover:border-hot'}`}>{c || 'All'}</button>)}</div>
    {error ? <Problem text={error} retry={reload} /> : !data ? <CardGhosts /> : !data.items.length ? <Empty title="No bikes here yet">Try another category.</Empty> : <div className={loading ? 'opacity-60 transition-opacity' : 'transition-opacity'}><CardGrid>{data.items.map((b, i) => <BikeCard key={b._id} bike={b} plan={plan} index={i} />)}</CardGrid></div>}
    {data?.total > data?.items.length && <p className="mt-8 text-center"><Link to="/bikes" className="btn btn-line">See all {data.total} bikes<ArrowRight className="size-4" /></Link></p>}
  </section>;
}
function Featured() {
  const { data } = useApi('/bikes?featured=1&limit=3'), l = data?.items || []; if (l.length < 3) return null;
  return <section className="wrap mt-24"><Reveal><h2 className="h2 mb-6">Start with one of these</h2></Reveal>
    <div className="grid gap-5 lg:grid-cols-[1.7fr_1fr]">{l.map((b, i) => <Reveal key={b._id} delay={i * 0.08} className={i ? '' : 'lg:row-span-2'}><Link to={`/bikes/${b.slug}`} className="group relative block h-full min-h-64 overflow-hidden rounded-xl"><Photo src={b.images[0]?.url} alt="" loading="lazy" className="absolute inset-0 size-full transition-transform duration-700 group-hover:scale-105" /><div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/50 to-transparent" /><div className="relative flex h-full min-h-64 flex-col justify-end p-6"><h3 className={`font-bold ${i ? 'text-3xl' : 'text-4xl md:text-5xl'}`}>{b.name}</h3>{!i && <p className="mt-3 max-w-md text-zinc-200">{b.description}</p>}<p className="mt-3 font-semibold text-ember">From {inr(b.price.daily)} a day</p></div></Link></Reveal>)}</div>
  </section>;
}
const WHY = [['The price is on the bike', 'Day, week and month prices are on every card. The total for your dates appears before you give us your details.'], ['The deposit is no surprise', 'You see the refundable deposit next to the rent, and the policy says what happens to it.'], ['You see the free days', 'Each bike has its own calendar. Days that are already booked cannot be picked.'], ['You pay at pickup', 'No card and no online payment. Look at the bike first, then pay.']];
const HOW = [['Choose', 'Pick a bike and your pickup and return days.'], ['Request', 'Sign up once, then send your request. You get a booking ID.'], ['Confirm', 'We check the request and confirm it. Follow the status under My bookings.'], ['Ride', 'Bring your original documents, pay the rent and deposit, and go.']];

export default function Home() {
  const { site } = useSite(), hero = site.heroImages[0], [one, ...rest] = site.heroTitle.split(/(?<=[.!?])\s+/); useTitle(TITLES['/']);
  return <>
    <section className="relative isolate overflow-hidden">
      {hero && <motion.img src={hero.url} alt="" initial={{ scale: 1.08, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 1.4, ease: 'easeOut' }} className="absolute inset-0 -z-20 size-full object-cover object-[60%_65%]" />}
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-ink via-ink/75 to-ink/20" /><div className="absolute inset-x-0 bottom-0 -z-10 h-32 bg-gradient-to-t from-ink to-transparent" />
      <div className="wrap pb-5 pt-7 md:pb-9 md:pt-11">
        <motion.h1 initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }} className="text-[clamp(2.9rem,7vw,5.25rem)] font-extrabold italic leading-[.88]">{one}{rest.length > 0 && <span className="block text-hot">{rest.join(' ')}</span>}</motion.h1>
        <p className="mt-3 max-w-xl text-zinc-200 md:text-lg">{site.heroText}</p>
        <div className="mt-5"><SearchBar /></div>
        <a href="#collection" className="btn btn-line mt-3 bg-ink/50">Book your bike<ChevronDown className="size-4" /></a>
        {hero?.credit && <p className="mt-2.5 text-[.7rem] text-zinc-300 md:absolute md:bottom-3 md:right-5">Photo: {hero.credit}</p>}
      </div>
    </section>
    <Collection />
    <Featured />
    <section className="mt-24 border-y border-line bg-panel py-16"><div className="wrap grid gap-10 lg:grid-cols-[1fr_1.6fr]"><Reveal><h2 className="h2">Why choose us</h2><p className="mt-4 max-w-sm text-lg text-mute">Renting a bike should take a few minutes, with nothing hidden.</p></Reveal><div className="grid gap-x-10 gap-y-8 sm:grid-cols-2">{WHY.map(([t, d], i) => <Reveal key={t} delay={i * 0.06}><div className="border-l-2 border-hot pl-5"><h3 className="text-2xl font-bold">{t}</h3><p className="mt-2 text-zinc-300">{d}</p></div></Reveal>)}</div></div></section>
    <section className="wrap mt-24"><Reveal><h2 className="h2 mb-8">How it works</h2></Reveal><ol className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">{HOW.map(([t, d], i) => <li key={t}><Reveal delay={i * 0.08}><div className="flex items-center gap-4"><span className="plate text-3xl">{i + 1}</span><span className="h-0.5 flex-1 bg-[repeating-linear-gradient(90deg,#55555d_0_14px,transparent_14px_26px)]" /></div><h3 className="mt-4 text-3xl font-bold">{t}</h3><p className="mt-2 text-zinc-300">{d}</p></Reveal></li>)}</ol></section>
    {site.testimonials.length > 0 && <section className="wrap mt-24"><h2 className="h2 mb-8">What riders say</h2><div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">{site.testimonials.map((t, i) => <Reveal key={i}><figure className="card h-full p-6"><blockquote className="text-lg">{t.text}</blockquote><figcaption className="mt-4 font-semibold text-ember">{t.name}</figcaption></figure></Reveal>)}</div></section>}
    {site.faqs.length > 0 && <section className="wrap mt-24 grid gap-8 lg:grid-cols-[1fr_1.6fr]"><Reveal><h2 className="h2">Questions people ask</h2></Reveal><div className="divide-y divide-line border-y border-line">{site.faqs.map((f, i) => <details key={i} className="group"><summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-lg font-semibold hover:text-ember">{f.q}<ChevronDown className="size-5 shrink-0 text-hot transition-transform group-open:rotate-180" /></summary><p className="max-w-[65ch] pb-5 text-zinc-300">{f.a}</p></details>)}</div></section>}
    <section className="wrap mt-24"><Reveal><h2 className="h2">Bike rental across Patna</h2><p className="mb-6 mt-4 max-w-[60ch] text-lg text-mute">We rent only in Patna, and riders from every area can book. Pick yours to read more.</p></Reveal><AreaLinks /></section>
    <section className="wrap mt-24" id="contact"><ContactBlock /></section>
  </>;
}
