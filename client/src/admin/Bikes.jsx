import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { api, query, useApi } from '../lib/api.js';
import { inr } from '../lib/format.js';
import { Empty, Note, Pager, Photo, Problem, Spinner } from '../components/ui.jsx';
import { Head, Table, Td } from './bits.jsx';

const Switch = ({ on, label, onClick }) => <button role="switch" aria-checked={on} aria-label={label} onClick={onClick} className={`relative h-7 w-12 rounded-full transition-colors ${on ? 'bg-hot' : 'bg-zinc-600'}`}><span className={`absolute top-1 size-5 rounded-full bg-white transition-all ${on ? 'left-6' : 'left-1'}`} /></button>;
export default function Bikes() {
  const [q, setQ] = useState(''), [page, setPage] = useState(1), [msg, setMsg] = useState({}), { data, error, reload } = useApi('/bikes' + query({ q, page, limit: 20, sort: 'new' }));
  const run = async (job, ok) => { setMsg({}); try { const r = await job(); await reload(); setMsg({ ok: typeof ok === 'function' ? ok(r) : ok }); } catch (e) { setMsg({ error: e.message }); } };
  return <><Head title="Bikes">{data?.items.some((b) => b.demo) && <button className="btn btn-line" onClick={() => confirm('Delete all demo bikes? Bikes you added or edited stay.') && run(() => api('/bikes/demo', { method: 'DELETE' }), (r) => `${r.deleted} demo bikes deleted${r.kept ? `. ${r.kept} stay because they have open bookings` : ''}`)}><Trash2 className="size-4" />Delete demo bikes</button>}<Link className="btn btn-hot" to="/admin/bikes/add"><Plus className="size-4" />Add bike</Link></Head>
    <label className="relative mb-4 block max-w-md"><span className="sr-only">Search bikes</span><Search className="absolute left-3 top-3.5 size-4 text-mute" /><input type="search" className="field pl-9" placeholder="Search bikes" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} /></label><div className="mb-4 empty:hidden"><Note {...msg} /></div>
    {error ? <Problem text={error} retry={reload} /> : !data ? <Spinner /> : !data.items.length ? <Empty title="No bikes found"><Link className="text-ember underline" to="/admin/bikes/add">Add a bike</Link></Empty> : <Table head={['Bike', 'Category', 'Day / week / month', 'Deposit', 'Available', 'On homepage', '']}>{data.items.map((b) => <tr key={b._id}>
      <Td><div className="flex items-center gap-3"><Photo src={b.images[0]?.url} alt="" loading="lazy" className="h-12 w-16 shrink-0 rounded" /><span><b className="font-semibold">{b.name}</b>{b.demo && <span className="block text-sm text-mute">Demo</span>}</span></div></Td><Td>{b.category}</Td><Td className="whitespace-nowrap">{[b.price.daily, b.price.weekly, b.price.monthly].map((n) => (n ? inr(n) : 'auto')).join(' / ')}</Td><Td>{inr(b.deposit)}</Td>
      <Td><Switch on={b.available} label={`${b.name} available`} onClick={() => run(() => api('/bikes/' + b._id, { method: 'PATCH', body: { available: !b.available } }))} /></Td><Td><Switch on={b.featured} label={`${b.name} on homepage`} onClick={() => run(() => api('/bikes/' + b._id, { method: 'PATCH', body: { featured: !b.featured } }))} /></Td>
      <Td><div className="flex gap-2"><Link className="btn btn-line btn-sm" to={`/admin/bikes/edit/${b._id}`} aria-label={`Edit ${b.name}`}><Pencil className="size-4" /></Link><button className="btn btn-line btn-sm" aria-label={`Delete ${b.name}`} onClick={() => confirm(`Delete ${b.name} and its photos?`) && run(() => api('/bikes/' + b._id, { method: 'DELETE' }), `${b.name} deleted`)}><Trash2 className="size-4" /></button></div></Td></tr>)}</Table>}
    <Pager page={data?.page} pages={data?.pages} onPage={setPage} /></>;
}
