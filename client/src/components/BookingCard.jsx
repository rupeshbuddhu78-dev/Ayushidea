import { Link } from 'react-router-dom';
import { day } from '../lib/format.js';
import PriceTable from './Price.jsx';
import { Photo, Status } from './ui.jsx';
export default function BookingCard({ b, children }) {
  return <article className="card overflow-hidden"><div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-raise px-5 py-3"><p>Booking ID <b className="ml-1 select-all font-display text-xl tracking-wide">{b.bookingId}</b></p><Status value={b.status} /></div>
    <div className="grid gap-6 p-5 md:grid-cols-[1fr_1.1fr]"><div><Photo src={b.bikeImage} alt="" className="mb-4 aspect-[16/10] w-full rounded-lg" /><h2 className="text-2xl font-bold"><Link to={`/bikes/${b.bikeSlug}`} className="hover:text-ember">{b.bikeName}</Link></h2><p className="mt-2 text-zinc-300">{day(b.from)} to {day(b.to)}</p>{b.pickupLocation && <p className="text-mute">Pickup: {b.pickupLocation}</p>}{b.note && <p className="mt-3 rounded-lg bg-raise p-3">Message from us: {b.note}</p>}</div><PriceTable parts={b.parts} total={b.total} deposit={b.deposit} days={b.days} /></div>{children && <div className="border-t border-line px-5 py-3">{children}</div>}</article>;
}
