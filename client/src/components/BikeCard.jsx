import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { inr, PLANS } from '../lib/format.js';
import { quote } from '../../../shared/pricing.js';
import { Photo } from './ui.jsx';

// A plan the owner left empty shows what that stay really costs.
export const planPrice = (price, plan) => price[plan] || quote(price, { daily: 1, weekly: 7, monthly: 30 }[plan]).total;
export default function BikeCard({ bike, plan = 'daily', index = 0, search = '' }) {
  const unit = PLANS.find(([k]) => k === plan)[1].toLowerCase(), to = `/bikes/${bike.slug}${search}`;
  return (
    <motion.article layout initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: Math.min(index, 7) * 0.05 }} className="group card relative flex flex-col overflow-hidden transition-colors hover:border-hot/70">
      <div className="relative aspect-[4/3] overflow-hidden bg-raise">
        <Photo src={bike.images[0]?.url} alt={bike.name} loading={index < 4 ? 'eager' : 'lazy'} className={`size-full transition-transform duration-700 group-hover:scale-105 ${bike.available ? '' : 'grayscale'}`} />
        {!bike.available && <span className="glass absolute left-3 top-3 rounded px-2.5 py-1 text-sm font-semibold">Not available</span>}
        <span className="plate absolute bottom-3 left-3" aria-label={`${inr(planPrice(bike.price, plan))} per ${unit}`}>{inr(planPrice(bike.price, plan))}<small>/ {unit}</small></span>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="text-[1.65rem] font-bold"><Link to={to} className="after:absolute after:inset-0">{bike.name}</Link></h3>
        <p className="mt-1.5 text-mute">{[bike.category, bike.engineCc && `${bike.engineCc} cc`, bike.mileage && `${bike.mileage} km/l`].filter(Boolean).join(', ')}</p>
        <div className="mt-auto flex items-center justify-between gap-3 pt-4"><span className="text-sm text-mute">Deposit {inr(bike.deposit)}</span>{bike.available && <Link to={`/booking/${bike._id}${search}`} className="btn btn-hot btn-sm relative z-10" aria-label={`Book ${bike.name}`}>Book now</Link>}</div>
      </div>
    </motion.article>
  );
}
export const CardGrid = ({ children }) => <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{children}</div>;
export const CardGhosts = ({ n = 8 }) => <CardGrid>{Array.from({ length: n }, (_, i) => <div key={i} className="card animate-pulse overflow-hidden" aria-hidden="true"><div className="aspect-[4/3] bg-raise" /><div className="space-y-3 p-4"><div className="h-6 w-2/3 rounded bg-raise" /><div className="h-4 w-1/2 rounded bg-raise" /><div className="h-9 rounded bg-raise" /></div></div>)}</CardGrid>;
