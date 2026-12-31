import { Link } from 'react-router-dom';
import { MapPin, Phone } from 'lucide-react';
import { useSite, useTitle } from '../lib/site.jsx';
import { phoneText, telHref } from '../lib/format.js';
import ContactBlock from '../components/ContactBlock.jsx';
import { AREAS, RIDES } from '../../../shared/patna.js';
import { TITLES } from '../../../shared/seo.js';

export function AreaLinks() {
  return <ul className="flex flex-wrap gap-2.5">{AREAS.map((a) => <li key={a.id}><Link to={'/bike-rental-patna#' + a.id} className="flex min-h-10 items-center gap-2 rounded-lg border border-line bg-panel px-4 font-medium text-zinc-200 transition-colors hover:border-hot"><MapPin className="size-4 text-hot" />{a.name}</Link></li>)}</ul>;
}
export default function Patna() {
  const { site } = useSite(); useTitle(TITLES['/bike-rental-patna']);
  return <div className="wrap pt-10">
    <h1 className="h2">Bike rental in Patna</h1>
    <p className="mt-4 max-w-[65ch] text-lg text-zinc-300">We rent bikes and scooters in Patna only, by the day, week or month. Riders from every part of the city can book here. Choose your bike and dates online, then call us to agree on where you collect it.</p>
    <div className="mt-6 flex flex-wrap gap-3"><Link to="/bikes" className="btn btn-hot">See bikes and prices</Link>{site.phone && <a href={telHref(site.phone)} className="btn btn-line"><Phone className="size-4" />Call {phoneText(site.phone)}</a>}</div>
    <h2 className="mb-6 mt-16 text-4xl font-bold">Areas of Patna</h2><AreaLinks />
    <div className="mt-10 grid gap-x-12 gap-y-9 md:grid-cols-2">{AREAS.map((a) => <section key={a.id} id={a.id} className="scroll-mt-24 border-l-2 border-hot pl-5"><h3 className="text-2xl font-bold">Bike on rent in {a.name}</h3><p className="mt-2 text-zinc-300">{a.text}</p><p className="mt-2 text-mute">Also nearby: {a.also}.</p></section>)}</div>
    <h2 className="mb-6 mt-16 text-4xl font-bold">Rides from Patna</h2>
    <dl className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{RIDES.map(([n, km, t]) => <div key={n} className="card p-5"><dt className="text-2xl font-bold">{n}<span className="block font-sans text-base font-medium text-ember">{km}</span></dt><dd className="mt-2 text-zinc-300">{t}</dd></div>)}</dl>
    <p className="mt-4 text-mute">Tell us before you take a bike out of the city.</p>
    <div className="mt-20"><ContactBlock /></div>
  </div>;
}
