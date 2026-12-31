import { inr, plural } from '../lib/format.js';
export default function PriceTable({ parts, total, deposit, days }) {
  return <dl className="space-y-2">{parts.map((p) => <div key={p.unit} className="flex justify-between gap-4 text-zinc-300"><dt>{plural(p.count, p.unit)} at {inr(p.rate)}</dt><dd className="tabular-nums">{inr(p.amount)}</dd></div>)}
    <div className="flex justify-between gap-4 border-t border-line pt-3 text-lg font-semibold"><dt>Rent for {plural(days, 'day')}</dt><dd className="tabular-nums">{inr(total)}</dd></div>
    <div className="flex justify-between gap-4 text-zinc-300"><dt>Refundable deposit</dt><dd className="tabular-nums">{inr(deposit)}</dd></div>
    <div className="flex items-center justify-between gap-4 border-t border-line pt-3"><dt className="font-semibold">Pay at pickup</dt><dd className="plate">{inr(total + deposit)}</dd></div></dl>;
}
