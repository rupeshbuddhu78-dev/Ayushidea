import { bikeTitle } from '../../../shared/seo.js';
import { useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ChevronLeft, ChevronRight, MapPin, MessageCircle, Phone } from 'lucide-react';
import { query, useApi } from '../lib/api.js';
import { useSite, useTitle } from '../lib/site.jsx';
import { inr, PLANS, telHref, waHref } from '../lib/format.js';
import { overlaps, quote, rentalDays } from '../../../shared/pricing.js';
import { planPrice } from '../components/BikeCard.jsx';
import Calendar from '../components/Calendar.jsx';
import PriceTable from '../components/Price.jsx';
import { Photo, Problem, Spinner } from '../components/ui.jsx';

function Gallery({ images, name }) {
  const [i, set] = useState(0), n = images.length, img = images[i], step = (d) => set((i + d + n) % n);
  return <div><div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-raise"><AnimatePresence initial={false}><motion.div key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }} className="absolute inset-0"><Photo src={img?.url} alt={`${name}${n > 1 ? `, photo ${i + 1} of ${n}` : ''}`} className="size-full" /></motion.div></AnimatePresence>
    {n > 1 && <><button onClick={() => step(-1)} aria-label="Previous photo" className="glass absolute left-3 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full hover:text-ember"><ChevronLeft /></button><button onClick={() => step(1)} aria-label="Next photo" className="glass absolute right-3 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full hover:text-ember"><ChevronRight /></button></>}</div>
    {n > 1 && <div className="mt-3 flex gap-3 overflow-x-auto p-0.5">{images.map((im, j) => <button key={im.url} onClick={() => set(j)} aria-label={`Show photo ${j + 1}`} aria-current={i === j} className={`h-16 w-24 shrink-0 overflow-hidden rounded-lg border-2 transition ${i === j ? 'border-hot' : 'border-transparent opacity-60 hover:opacity-100'}`}><Photo src={im.url} className="size-full" /></button>)}</div>}
    {img?.credit && <p className="mt-2 text-xs text-mute">Photo: {img.credit}</p>}</div>;
}
const List = ({ title, items }) => items.length > 0 && <section><h2 className="mb-3 text-2xl font-bold">{title}</h2><ul className="list-disc space-y-1.5 pl-5 text-zinc-300 marker:text-hot">{items.map((t) => <li key={t}>{t}</li>)}</ul></section>;

export default function BikeDetails() {
  const { slug } = useParams(), [sp] = useSearchParams(), go = useNavigate(), { site } = useSite(), { data, error, reload } = useApi('/bikes/' + encodeURIComponent(slug)), [picked, setPicked] = useState(null), bike = data?.bike;
  useTitle(bike ? bikeTitle(bike.name) : '');
  if (error) return <Problem text={error} retry={reload} />; if (!data) return <Spinner />;
  const asked = { from: sp.get('from') || '', to: sp.get('to') || '' }, range = picked || (asked.from && asked.to && !data.busy.some((b) => overlaps(b, asked)) ? asked : { from: '', to: '' });
  const price = range.from && range.to ? quote(bike.price, rentalDays(range.from, range.to)) : null;
  const specs = [['Engine', bike.engineCc && `${bike.engineCc} cc`], ['Mileage', bike.mileage && `${bike.mileage} km/l`], ['Power', bike.power], ['Gearbox', bike.gears], ['Fuel', bike.fuel], ['Seats', bike.seats], ['Model year', bike.modelYear], ['Category', bike.category]].filter(([, v]) => v);
  return <div className="wrap pt-6">
    <Link to="/bikes" className="mb-5 inline-flex items-center gap-2 py-2 text-mute hover:text-ember"><ArrowLeft className="size-4" />All bikes</Link>
    <div className="grid gap-10 lg:grid-cols-[1.45fr_1fr]">
      <div className="min-w-0 space-y-10"><Gallery images={bike.images} name={bike.name} />
        <section><p className="font-semibold text-ember">{bike.brand}</p><h1 className="mt-1 text-[clamp(2.5rem,6vw,4rem)] font-extrabold italic">{bike.name}</h1><p className="mt-4 max-w-[62ch] text-lg text-zinc-300">{bike.description}</p></section>
        <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-4">{specs.map(([k, v]) => <div key={k} className="bg-panel p-4"><dt className="text-sm text-mute">{k}</dt><dd className="mt-1 font-display text-2xl font-bold">{v}</dd></div>)}</dl>
        <div className="grid gap-8 sm:grid-cols-2"><List title="Rental rules" items={bike.rules} /><List title="Documents to bring" items={bike.documents} /></div>
        <p className="text-zinc-300">Before you book, read the <Link className="text-ember underline" to="/policies">rental rules</Link>, the <Link className="text-ember underline" to="/terms-and-conditions">terms and conditions</Link>, the <Link className="text-ember underline" to="/security-deposit-policy">deposit policy</Link> and the <Link className="text-ember underline" to="/cancellation-policy">cancellation policy</Link>.</p>
      </div>
      <aside className="card h-fit space-y-6 p-5 lg:sticky lg:top-20 sm:p-6">
        <dl className="grid grid-cols-3 gap-2 text-center">{PLANS.map(([k, t]) => <div key={k} className="rounded-lg bg-raise px-1 py-3"><dt className="text-sm text-mute">{t}</dt><dd className="font-display text-2xl font-bold text-hot">{inr(planPrice(bike.price, k))}</dd></div>)}</dl>
        <p className="flex justify-between text-zinc-300"><span>Refundable deposit</span><b className="text-white">{inr(bike.deposit)}</b></p>
        {bike.pickupLocation && <p className="flex gap-2.5 text-zinc-300"><MapPin className="mt-1 size-4 shrink-0 text-hot" /><span>Pickup: {bike.pickupLocation}</span></p>}
        {bike.available ? <><Calendar busy={data.busy} {...range} onChange={(from, to) => setPicked({ from, to })} />{price && <PriceTable {...price} deposit={bike.deposit} />}<button className="btn btn-hot w-full text-lg" onClick={() => go(`/booking/${bike._id}` + (price ? query(range) : ''))}>Book now</button></> : <p className="rounded-lg border border-line bg-raise p-4 font-semibold">This bike is not available right now.</p>}
        {(site.phone || site.whatsapp) && <div className="flex gap-3">{site.phone && <a className="btn btn-line flex-1" href={telHref(site.phone)}><Phone className="size-4" />Call</a>}{site.whatsapp && <a className="btn btn-line flex-1" target="_blank" rel="noreferrer" href={waHref(site.whatsapp, `Hello, I want to rent the ${bike.name}.`)}><MessageCircle className="size-4" />WhatsApp</a>}</div>}
      </aside>
    </div>
  </div>;
}
