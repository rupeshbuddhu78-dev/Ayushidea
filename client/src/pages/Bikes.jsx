import { TITLES } from '../../../shared/seo.js';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal } from 'lucide-react';
import { query, useApi } from '../lib/api.js';
import { useTitle } from '../lib/site.jsx';
import { addDays, day, PLANS, today } from '../lib/format.js';
import BikeCard, { CardGhosts, CardGrid } from '../components/BikeCard.jsx';
import { Check, Empty, Field, Pager, Problem, Toggle } from '../components/ui.jsx';

export default function Bikes() {
  useTitle(TITLES['/bikes']);
  const [sp, setSp] = useSearchParams(), f = Object.fromEntries(sp), [plan, setPlan] = useState('daily'), [open, setOpen] = useState(false), [q, setQ] = useState(f.q || '');
  const change = (o) => setSp(new URLSearchParams(query({ ...f, page: '', ...o })), { replace: true });
  useEffect(() => { if (q === (f.q || '')) return; const t = setTimeout(() => change({ q }), 350); return () => clearTimeout(t); }, [q]);
  const { data, error, loading, reload } = useApi('/bikes' + query({ ...f, ...(!(f.from && f.to) && { from: '', to: '' }), limit: 12 }));
  const dates = f.from && f.to ? query({ from: f.from, to: f.to }) : '', any = Object.keys(f).some((k) => k !== 'page' && k !== 'sort');
  return <div className="wrap pt-10">
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4"><div><h1 className="h2">All bikes</h1><p className="mt-2 text-mute" aria-live="polite">{data ? `${data.total} ${data.total === 1 ? 'bike' : 'bikes'}` : 'Loading'}{dates && ` free from ${day(f.from)} to ${day(f.to)}`}</p></div><Toggle label="Show price per" options={PLANS} value={plan} onChange={setPlan} /></div>
    <div className="card mb-7 p-4">
      <div className="flex gap-3"><label className="relative flex-1"><span className="sr-only">Search bikes</span><Search className="absolute left-3 top-3.5 size-4 text-mute" /><input type="search" className="field pl-9" placeholder="Search by name or brand" value={q} onChange={(e) => setQ(e.target.value)} /></label><button className="btn btn-line lg:hidden" aria-expanded={open} onClick={() => setOpen(!open)}><SlidersHorizontal className="size-4" />Filters</button></div>
      <div className={`${open ? 'grid' : 'hidden'} mt-4 grid-cols-2 items-end gap-3 lg:grid lg:grid-cols-6`}>
        <Field label="Category" as="select" value={f.category || ''} onChange={(e) => change({ category: e.target.value })}><option value="">All</option>{data?.categories.map((c) => <option key={c}>{c}</option>)}</Field>
        <Field label="Brand" as="select" value={f.brand || ''} onChange={(e) => change({ brand: e.target.value })}><option value="">All</option>{data?.brands.map((c) => <option key={c}>{c}</option>)}</Field>
        <Field label="Daily price" as="select" value={f.maxPrice || ''} onChange={(e) => change({ maxPrice: e.target.value })}><option value="">Any</option>{[1000, 1500, 2000, 3000, 5000].map((n) => <option key={n} value={n}>Up to ₹{n.toLocaleString('en-IN')}</option>)}</Field>
        <Field label="Sort by" as="select" value={f.sort || ''} onChange={(e) => change({ sort: e.target.value })}><option value="">Featured first</option><option value="price-asc">Price, low to high</option><option value="price-desc">Price, high to low</option><option value="cc">Biggest engine</option><option value="new">Newest</option></Field>
        <Field label="Pickup" type="date" min={today()} max={addDays(today(), 365)} value={f.from || ''} onChange={(e) => change({ from: e.target.value, to: e.target.value && (!f.to || f.to < e.target.value) ? e.target.value : e.target.value && f.to })} />
        <Field label="Return" type="date" min={f.from || today()} disabled={!f.from} value={f.to || ''} onChange={(e) => change({ to: e.target.value })} />
        <div className="col-span-2 flex flex-wrap items-center justify-between gap-3 lg:col-span-6"><Check label="Only available bikes" checked={f.available === '1'} onChange={(e) => change({ available: e.target.checked ? '1' : '' })} />{any && <button className="font-semibold text-ember hover:underline" onClick={() => { setQ(''); setSp({}); }}>Clear filters</button>}</div>
      </div>
    </div>
    {error ? <Problem text={error} retry={reload} /> : !data ? <CardGhosts /> : !data.items.length ? <Empty title="No bike matches">Change the dates or clear the filters.</Empty> : <div className={loading ? 'opacity-60' : ''}><CardGrid>{data.items.map((b, i) => <BikeCard key={b._id} bike={b} plan={plan} index={i} search={dates} />)}</CardGrid></div>}
    <Pager page={data?.page} pages={data?.pages} onPage={(page) => { setSp(new URLSearchParams(query({ ...f, page }))); window.scrollTo({ top: 0 }); }} />
  </div>;
}
