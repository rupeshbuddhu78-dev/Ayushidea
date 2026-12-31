import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { addDays, today, day } from '../lib/format.js';
import { overlaps } from '../../../shared/pricing.js';

const pad = (n) => String(n).padStart(2, '0');
// Free and booked days for one bike. The first tap sets the pickup day, the second the return day.
export default function Calendar({ busy, from, to, onChange }) {
  const now = today(), last = addDays(now, 545), [ym, setYm] = useState((from || addDays(now, 3)).slice(0, 7));
  const [y, m] = ym.split('-').map(Number), count = new Date(Date.UTC(y, m, 0)).getUTCDate(), lead = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7;
  const move = (n) => { const t = y * 12 + m - 1 + n; setYm(`${Math.floor(t / 12)}-${pad(t % 12 + 1)}`); };
  const taken = (d) => busy.some((b) => d >= b.from && d <= b.to);
  const pick = (d) => { if (!from || to || d < from || busy.some((b) => overlaps(b, { from, to: d }))) onChange(d, ''); else onChange(from, d); };
  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <button type="button" className="btn btn-line btn-sm px-2" aria-label="Previous month" disabled={ym <= now.slice(0, 7)} onClick={() => move(-1)}><ChevronLeft className="size-5" /></button>
        <p className="font-display text-xl font-bold" aria-live="polite">{day(ym + '-01', { month: 'long', year: 'numeric' })}</p>
        <button type="button" className="btn btn-line btn-sm px-2" aria-label="Next month" disabled={ym >= last.slice(0, 7)} onClick={() => move(1)}><ChevronRight className="size-5" /></button>
      </div>
      <div className="grid grid-cols-7 gap-y-1 text-center tabular-nums">
        {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => <span key={d} className="py-1 text-xs text-mute">{d}</span>)}
        {Array.from({ length: count }, (_, i) => {
          const d = `${ym}-${pad(i + 1)}`, off = d < now || d > last, booked = taken(d), end = d === from || d === to, mid = from && to && d > from && d < to;
          return <button key={d} type="button" disabled={off || booked} onClick={() => pick(d)} aria-pressed={!!(end || mid)} aria-label={`${day(d)}${booked ? ', booked' : ''}`} style={i ? undefined : { gridColumnStart: lead + 1 }}
            className={`min-h-10 rounded-md text-sm font-medium transition-colors ${end ? 'bg-hot text-ink' : mid ? 'rounded-none bg-hot/25' : booked ? 'text-zinc-500 line-through' : off ? '' : 'hover:bg-raise'}`}>{i + 1}</button>;
        })}
      </div>
      <p className="mt-3 text-sm text-mute">{busy.length ? 'Crossed-out days are booked. ' : ''}{!from || to ? 'Tap a pickup day, then a return day.' : 'Now tap the return day.'}</p>
    </div>
  );
}
