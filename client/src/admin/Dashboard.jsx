import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApi } from '../lib/api.js';
import { day, inr, plural } from '../lib/format.js';
import { Empty, Problem, Spinner, Status, Toggle } from '../components/ui.jsx';
import { Head, Table, Td } from './bits.jsx';

const month = (m, o = { month: 'short' }) => day(m + '-01', o);
const short = (n) => (n >= 1e5 ? `${+(n / 1e5).toFixed(1)}L` : n >= 1e3 ? `${+(n / 1e3).toFixed(1)}k` : String(n));
function niceTop(max, whole) { if (max <= 0) return whole ? 4 : 1000; const raw = max / 4, p = 10 ** Math.floor(Math.log10(raw)), step = [1, 2, 2.5, 5, 10].map((k) => k * p).find((s) => s >= raw && (!whole || Number.isInteger(s))) || 1; return step * 4; }
function Bars({ rows, k, money }) {
  const [on, set] = useState(null), W = 720, H = 250, L = 46, B = 28, T = 12, top = niceTop(Math.max(...rows.map((r) => r[k])), !money), slot = (W - L) / rows.length, bw = Math.min(24, slot * 0.6), y = (v) => T + (H - T - B) * (1 - v / top), hit = on == null ? null : rows[on];
  return <div className="relative overflow-x-auto"><div className="relative min-w-[34rem]"><svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`${money ? 'Booking value' : 'Bookings'} by pickup month. The table below has the numbers.`}>
    {[0, 1, 2, 3, 4].map((i) => <g key={i}><line x1={L} x2={W} y1={y(top * i / 4)} y2={y(top * i / 4)} stroke="#2e2e33" /><text x={L - 8} y={y(top * i / 4) + 4} textAnchor="end" fontSize="12" fill="#a3a3ab">{money ? '₹' : ''}{short(top * i / 4)}</text></g>)}
    {rows.map((r, i) => { const x = L + slot * i + (slot - bw) / 2, h = y(0) - y(r[k]), c = Math.min(4, h); return <g key={r.month}>{h > 0 && <path d={`M${x} ${y(0)}V${y(0) - h + c}q0 ${-c} ${c} ${-c}h${bw - 2 * c}q${c} 0 ${c} ${c}V${y(0)}z`} fill={on === i ? '#ff8a4c' : '#ff5a0a'} />}<text x={x + bw / 2} y={H - 8} textAnchor="middle" fontSize="12" fill="#a3a3ab">{month(r.month)}</text><rect x={L + slot * i} y="0" width={slot} height={H} fill="transparent" onPointerEnter={() => set(i)} onPointerLeave={() => set(null)} onPointerDown={() => set(i)} /></g>; })}</svg>
    {hit && <div className="pointer-events-none absolute top-0 -translate-x-1/2 whitespace-nowrap rounded-lg border border-line bg-ink px-3 py-2 text-sm shadow-xl" style={{ left: `${Math.min(88, Math.max(14, (L + slot * (on + 0.5)) / W * 100))}%` }}><b>{money ? inr(hit[k]) : plural(hit[k], 'booking')}</b><span className="ml-2 text-mute">{month(hit.month, { month: 'long', year: 'numeric' })}</span></div>}
  </div></div>;
}
const Tile = ({ label, value, to, sub }) => <Link to={to} className="card block p-4 transition-colors hover:border-hot"><p className="text-sm text-mute">{label}</p><p className="mt-1 font-display text-4xl font-bold">{value}</p>{sub && <p className="mt-1 text-sm text-mute">{sub}</p>}</Link>;
export default function Dashboard() {
  const { data: d, error, reload } = useApi('/dashboard'), [k, setK] = useState('revenue');
  if (error) return <Problem text={error} retry={reload} />; if (!d) return <Spinner />;
  return <><Head title="Dashboard" />
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4"><Tile label="Bikes" value={d.bikes} to="/admin/bikes" sub={`${d.available} available, ${d.unavailable} unavailable`} /><Tile label="Waiting for you" value={d.pending} to="/admin/bookings?status=Pending" sub="Pending bookings" /><Tile label="Bookings" value={d.bookings} to="/admin/bookings" sub={`${d.confirmed} confirmed, ${d.active} on the road`} /><Tile label="New enquiries" value={d.unread} to="/admin/enquiries" /></div>
    <section className="card mt-5 p-5"><div className="mb-5 flex flex-wrap items-start justify-between gap-4"><div><h2 className="text-2xl font-bold">Revenue</h2><p className="mt-2 font-display text-4xl font-bold">{inr(d.revenue)}</p><p className="mt-1 text-sm text-mute">{inr(d.revenueMonth)} this month. Rent of confirmed, active and completed bookings by pickup month, without deposits. The chart ends three months ahead.</p></div><Toggle label="Chart shows" options={[['revenue', 'Revenue'], ['bookings', 'Bookings']]} value={k} onChange={setK} /></div>
      <Bars rows={d.monthly} k={k} money={k === 'revenue'} /><details className="mt-3 text-sm"><summary className="cursor-pointer text-mute hover:text-ember">Show as a table</summary><table className="mt-3 w-full max-w-md text-left tabular-nums"><thead className="text-mute"><tr><th className="py-1 font-medium">Month</th><th className="font-medium">Revenue</th><th className="font-medium">Bookings</th></tr></thead><tbody>{d.monthly.map((m) => <tr key={m.month} className="border-t border-line"><td className="py-1.5">{month(m.month, { month: 'long', year: 'numeric' })}</td><td>{inr(m.revenue)}</td><td>{m.bookings}</td></tr>)}</tbody></table></details></section>
    <h2 className="mb-4 mt-8 text-2xl font-bold">Recent bookings</h2>{d.recent.length ? <Table head={['Booking', 'Customer', 'Bike', 'Dates', 'Rent', 'Status']}>{d.recent.map((b) => <tr key={b._id}><Td><Link className="font-semibold text-ember hover:underline" to={`/admin/bookings?q=${b.bookingId}`}>{b.bookingId}</Link></Td><Td>{b.customer.name}</Td><Td>{b.bikeName}</Td><Td>{day(b.from)} to {day(b.to)}</Td><Td>{inr(b.total)}</Td><Td><Status value={b.status} /></Td></tr>)}</Table> : <Empty title="No bookings yet">New requests from the website appear here.</Empty>}</>;
}
