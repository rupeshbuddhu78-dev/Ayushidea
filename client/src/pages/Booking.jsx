import { useState } from 'react';
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { api, useApi } from '../lib/api.js';
import { loginLink, useAccount } from '../lib/account.jsx';
import { useTitle } from '../lib/site.jsx';
import { day, phoneText } from '../lib/format.js';
import { overlaps, quote, rentalDays } from '../../../shared/pricing.js';
import Calendar from '../components/Calendar.jsx';
import PriceTable from '../components/Price.jsx';
import { Check, Field, Note, Photo, Problem, Spinner } from '../components/ui.jsx';

export default function Booking() {
  const { bikeId } = useParams(), [sp] = useSearchParams(), go = useNavigate(), { data, error, reload } = useApi('/bikes/' + encodeURIComponent(bikeId));
  const [picked, setPicked] = useState(null), [state, set] = useState({}); useTitle('Book your bike'); const { account, ready, setAccount } = useAccount();
  if (ready && !account) return <Navigate to={loginLink(`/booking/${bikeId}` + (sp.size ? `?${sp}` : ''), 'signup')} replace />;
  if (error) return <Problem text={error} retry={reload} />; if (!data || !ready) return <Spinner />;
  const { bike, busy } = data, asked = { from: sp.get('from') || '', to: sp.get('to') || '' }, range = picked || (asked.from && asked.to && !busy.some((b) => overlaps(b, asked)) ? asked : { from: '', to: '' });
  const price = range.from && range.to ? quote(bike.price, rentalDays(range.from, range.to)) : null;
  async function send(e) {
    e.preventDefault(); if (!price) return set({ error: 'Choose the pickup and return dates first' });
    const f = Object.fromEntries(new FormData(e.currentTarget)); set({ busy: true });
    try { const { booking } = await api('/bookings', { method: 'POST', body: { ...f, agree: f.agree === 'on', bikeId: bike._id, ...range } }); setAccount({ ...account, address: f.address, licence: f.licence }); go('/booking-success', { state: { booking }, replace: true }); }
    catch (x) { set({ error: x.message }); if (x.status === 401) setAccount(null); if (x.status === 409) { setPicked({ from: '', to: '' }); reload(); } }
  }
  if (!bike.available) return <div className="wrap pt-10"><Problem text={`${bike.name} is not available right now.`} /><p className="text-center"><Link className="btn btn-hot" to="/bikes">See other bikes</Link></p></div>;
  return <form onSubmit={send} className="wrap pt-10"><h1 className="h2 mb-8">Book the {bike.name}</h1>
    <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr]"><div className="space-y-8">
      <section className="card p-5 sm:p-6"><h2 className="mb-4 text-2xl font-bold">Your dates</h2><Calendar busy={busy} {...range} onChange={(from, to) => { setPicked({ from, to }); set({}); }} /></section>
      <section className="card p-5 sm:p-6"><h2 className="mb-4 text-2xl font-bold">Your details</h2><div className="grid gap-4 sm:grid-cols-2">
        <Field className="sm:col-span-2" label="Full name, as on your licence" name="name" required maxLength={80} autoComplete="name" defaultValue={account.name} />
        <Field label="Mobile number" value={phoneText(account.mobile)} readOnly hint="From your account" /><Field label="Email" name="email" type="email" required autoComplete="email" defaultValue={account.email} />
        <Field className="sm:col-span-2" label="Address" name="address" as="textarea" rows={2} required maxLength={300} autoComplete="street-address" defaultValue={account.address} />
        <Field className="sm:col-span-2" label="Driving licence number" name="licence" required maxLength={20} autoCapitalize="characters" defaultValue={account.licence} hint="Bring the original when you collect the bike." />
      </div></section></div>
      <aside className="card h-fit space-y-5 p-5 lg:sticky lg:top-20 sm:p-6"><div className="flex gap-4"><Photo src={bike.images[0]?.url} alt="" className="h-20 w-28 rounded-lg" /><div><p className="font-display text-2xl font-bold">{bike.name}</p>{bike.pickupLocation && <p className="text-sm text-mute">Pickup: {bike.pickupLocation}</p>}</div></div>
        {price ? <><p className="text-zinc-300">{day(range.from)} to {day(range.to)}</p><PriceTable {...price} deposit={bike.deposit} /></> : <p className="text-mute">Choose your dates to see the total.</p>}
        <Check name="agree" required label={<>I accept the <Link target="_blank" className="text-ember underline" to="/policies">rental rules</Link>, including paying in full for any damage, the <Link target="_blank" className="text-ember underline" to="/terms-and-conditions">terms</Link>, the <Link target="_blank" className="text-ember underline" to="/bike-rental-agreement">rental agreement</Link> and the <Link target="_blank" className="text-ember underline" to="/privacy-policy">privacy policy</Link>.</>} />
        <Note {...state} /><button className="btn btn-hot w-full text-lg" disabled={state.busy}>{state.busy ? 'Sending' : 'Send booking request'}</button><p className="text-sm text-mute">Nothing is charged now. We confirm the request first, and you pay at pickup.</p>
      </aside></div></form>;
}
