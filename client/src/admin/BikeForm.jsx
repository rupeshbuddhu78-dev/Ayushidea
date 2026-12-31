import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api, useApi } from '../lib/api.js';
import { inr } from '../lib/format.js';
import { quote } from '../../../shared/pricing.js';
import { Check, Field, Note, Problem, Spinner } from '../components/ui.jsx';
import Photos from './Photos.jsx';
import { Head } from './bits.jsx';

const NEW = { name: '', brand: '', category: 'Sports', modelYear: '', description: '', images: [], engineCc: '', mileage: '', power: '', gears: '', fuel: 'Petrol', seats: 2, price: { daily: '', weekly: '', monthly: '' }, deposit: '', pickupLocation: '', rules: 'The rider named in the booking must be the one who rides\nHelmets must be worn at all times\nReturn the bike with the same fuel level', documents: 'Original driving licence valid for this vehicle\nGovernment photo ID\nAddress proof', available: true, featured: false };
const Part = ({ title, children }) => <section className="card p-5"><h2 className="mb-4 text-2xl font-bold">{title}</h2>{children}</section>;
export default function BikeForm() {
  const { id } = useParams(), go = useNavigate(), { data, error, reload } = useApi(id ? '/bikes/' + id : null), [f, setF] = useState(id ? null : NEW), [state, set] = useState({});
  useEffect(() => { if (data) { const b = data.bike; setF({ ...NEW, ...b, modelYear: b.modelYear ?? '', price: { ...b.price, weekly: b.price.weekly || '', monthly: b.price.monthly || '' }, rules: b.rules.join('\n'), documents: b.documents.join('\n') }); } }, [data]);
  if (error) return <Problem text={error} retry={reload} />; if (!f) return <Spinner />;
  const bind = (k) => ({ value: f[k], onChange: (e) => setF({ ...f, [k]: e.target.value }) }), price = (k) => ({ type: 'number', min: 0, step: 1, inputMode: 'numeric', value: f.price[k], onChange: (e) => setF({ ...f, price: { ...f.price, [k]: e.target.value } }) }), num = { type: 'number', min: 0, inputMode: 'numeric' };
  const p = { daily: +f.price.daily || 0, weekly: +f.price.weekly || 0, monthly: +f.price.monthly || 0 };
  async function save(e) {
    e.preventDefault(); set({ busy: true }); const lines = (t) => t.split('\n').map((s) => s.trim()).filter(Boolean);
    try { await api(id ? '/bikes/' + id : '/bikes', { method: id ? 'PUT' : 'POST', body: { ...f, price: p, deposit: +f.deposit || 0, engineCc: +f.engineCc || 0, mileage: +f.mileage || 0, seats: +f.seats || 2, rules: lines(f.rules), documents: lines(f.documents) } }); go('/admin/bikes'); } catch (x) { set({ error: x.message }); }
  }
  return <form onSubmit={save} className="max-w-4xl space-y-5"><Head title={id ? 'Edit bike' : 'Add bike'} />
    <Part title="Photos"><Photos images={f.images} onChange={(images) => setF((o) => ({ ...o, images }))} label="Bike photos" hint="The first photo is shown on the card. Uploaded photos are kept in your Cloudinary account." /></Part>
    <Part title="Bike"><div className="grid gap-4 sm:grid-cols-2"><Field label="Name" required maxLength={100} placeholder="Royal Enfield Classic 350" {...bind('name')} /><Field label="Brand" required maxLength={60} {...bind('brand')} /><Field label="Category" as="select" {...bind('category')}>{['Sports', 'Cruiser', 'Scooter', 'Adventure', 'Premium'].map((c) => <option key={c}>{c}</option>)}</Field><Field label="Model year" {...num} min={1950} max={2100} {...bind('modelYear')} /><Field className="sm:col-span-2" label="Description" as="textarea" rows={3} maxLength={3000} {...bind('description')} /></div></Part>
    <Part title="Specifications"><div className="grid grid-cols-2 gap-4 sm:grid-cols-3"><Field label="Engine (cc)" {...num} {...bind('engineCc')} /><Field label="Mileage (km/l)" {...num} step="any" {...bind('mileage')} /><Field label="Power" placeholder="20 PS" {...bind('power')} /><Field label="Gearbox" placeholder="5-speed manual" {...bind('gears')} /><Field label="Fuel" {...bind('fuel')} /><Field label="Seats" {...num} min={1} max={3} {...bind('seats')} /></div></Part>
    <Part title="Prices in rupees"><div className="grid grid-cols-2 gap-4 sm:grid-cols-4"><Field label="Per day" required {...price('daily')} min={1} /><Field label="Per week" {...price('weekly')} hint="7 days" /><Field label="Per month" {...price('monthly')} hint="30 days" /><Field label="Deposit" {...num} step={1} {...bind('deposit')} /></div>{p.daily > 0 && <p className="mt-4 text-mute">Customers will pay {[3, 10, 30].map((d) => `${inr(quote(p, d).total)} for ${d} days`).join(', ')}.</p>}</Part>
    <Part title="Rental details"><div className="grid gap-4 sm:grid-cols-2"><Field className="sm:col-span-2" label="Pickup location" maxLength={300} {...bind('pickupLocation')} /><Field label="Rental rules" as="textarea" rows={5} hint="One on each line" {...bind('rules')} /><Field label="Documents to bring" as="textarea" rows={5} hint="One on each line" {...bind('documents')} /><Check label="Available for booking" checked={f.available} onChange={(e) => setF({ ...f, available: e.target.checked })} /><Check label="Feature on the homepage" checked={f.featured} onChange={(e) => setF({ ...f, featured: e.target.checked })} /></div></Part>
    <Note error={state.error} /><div className="flex gap-3"><button className="btn btn-hot" disabled={state.busy}>{state.busy ? 'Saving' : 'Save bike'}</button><Link to="/admin/bikes" className="btn btn-line">Cancel</Link></div></form>;
}
