import { useEffect, useId, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { LoaderCircle, ChevronLeft, ChevronRight, X } from 'lucide-react';

export const Reveal = ({ children, delay = 0, className }) => (
  <motion.div className={className} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.5, delay, ease: [0.2, 0.7, 0.2, 1] }}>{children}</motion.div>
);
// A photo that falls back to a drawing when the link is broken.
export function Photo({ src, alt = '', className = '', ...p }) {
  const [bad, setBad] = useState(false);
  useEffect(() => setBad(false), [src]);
  return <img src={bad || !src ? '/no-photo.svg' : src} alt={alt} onError={() => setBad(true)} className={`object-cover ${className}`} {...p} />;
}
export const Spinner = ({ label = 'Loading' }) => <div className="flex items-center justify-center gap-3 py-16 text-mute" role="status"><LoaderCircle className="size-5 animate-spin text-hot" />{label}</div>;
export const Problem = ({ text, retry }) => <div className="card mx-auto my-8 max-w-lg p-6 text-center" role="alert"><p>{text}</p>{retry && <button className="btn btn-line mt-4" onClick={retry}>Try again</button>}</div>;
export const Empty = ({ title, children }) => <div className="card p-10 text-center"><p className="font-display text-2xl font-bold">{title}</p>{children && <div className="mt-2 text-mute">{children}</div>}</div>;

export function Field({ label, hint, as: Tag = 'input', className = '', children, ...p }) {
  const id = useId();
  return <div className={className}><label htmlFor={id} className="mb-1.5 block text-sm font-medium text-zinc-200">{label}</label><Tag id={id} className="field" aria-describedby={hint ? id + 'h' : undefined} {...p}>{children}</Tag>{hint && <p id={id + 'h'} className="mt-1 text-sm text-mute">{hint}</p>}</div>;
}
export const Check = ({ label, className = '', ...p }) => <label className={`flex cursor-pointer items-start gap-3 ${className}`}><input type="checkbox" className="mt-0.5 size-5 shrink-0 accent-hot" {...p} /><span>{label}</span></label>;
export const Note = ({ error, ok }) => (error || ok ? <p role={error ? 'alert' : 'status'} className={`rounded-lg border px-4 py-3 text-sm ${error ? 'border-red-400/50 bg-red-500/10 text-red-200' : 'border-emerald-400/50 bg-emerald-500/10 text-emerald-200'}`}>{error || ok}</p> : null);
export const Toggle = ({ options, value, onChange, label }) => (
  <div role="group" aria-label={label} className="inline-flex rounded-lg border border-line bg-panel p-1">
    {options.map(([v, t]) => <button key={v} type="button" aria-pressed={v === value} onClick={() => onChange(v)} className={`relative min-h-9 rounded-md px-4 text-sm font-semibold transition-colors ${v === value ? 'bg-hot text-ink' : 'text-zinc-300 hover:text-white'}`}>{t}</button>)}
  </div>
);
export function Pager({ page, pages, onPage }) {
  if (!(pages > 1)) return null;
  return <nav aria-label="Pages" className="mt-8 flex items-center justify-center gap-4"><button className="btn btn-line btn-sm" disabled={page <= 1} onClick={() => onPage(page - 1)} aria-label="Previous page"><ChevronLeft className="size-4" /></button><span className="tabular-nums text-mute">Page {page} of {pages}</span><button className="btn btn-line btn-sm" disabled={page >= pages} onClick={() => onPage(page + 1)} aria-label="Next page"><ChevronRight className="size-4" /></button></nav>;
}
export function Dialog({ title, onClose, children }) {
  const ref = useRef();
  useEffect(() => { const d = ref.current; d.showModal(); return () => d.close(); }, []);
  return <dialog ref={ref} aria-label={title} onCancel={(e) => { e.preventDefault(); onClose(); }} onClick={(e) => e.target === ref.current && onClose()} className="m-auto w-[calc(100%-2rem)] max-w-xl rounded-xl border border-line bg-panel p-0 text-white backdrop:bg-black/70 backdrop:backdrop-blur-sm"><div className="p-6"><div className="mb-4 flex items-start justify-between gap-4"><h2 className="text-2xl font-bold">{title}</h2><button onClick={onClose} aria-label="Close" className="-m-2 p-2 text-mute hover:text-white"><X className="size-5" /></button></div>{children}</div></dialog>;
}
// Shows the admin's plain text: blank lines, "## " headings and "- " list items.
export function Prose({ text = '' }) {
  const out = []; let list = null;
  text.split('\n').forEach((raw, i) => {
    const l = raw.trim();
    if (l.startsWith('- ')) { if (!list) out.push(list = { k: i, items: [] }); list.items.push(l.slice(2)); return; }
    list = null; if (l) out.push(l.startsWith('## ') ? { k: i, h: l.slice(3) } : { k: i, p: l });
  });
  return <div className="max-w-[68ch] space-y-4 text-lg leading-relaxed text-zinc-300">{out.map((b) => (b.h ? <h2 key={b.k} className="pt-4 text-2xl font-bold text-white">{b.h}</h2> : b.p ? <p key={b.k}>{b.p}</p> : <ul key={b.k} className="list-disc space-y-2 pl-5 marker:text-hot">{b.items.map((t, j) => <li key={j}>{t}</li>)}</ul>))}</div>;
}
const TONE = { Pending: 'border-amber-300/50 text-amber-200', Confirmed: 'border-emerald-400/50 text-emerald-300', Active: 'border-sky-400/50 text-sky-300', Completed: 'border-zinc-500 text-zinc-300', Rejected: 'border-red-400/50 text-red-300', Cancelled: 'border-red-400/50 text-red-300' };
export const Status = ({ value }) => <span className={`inline-block rounded border px-2 py-0.5 text-sm font-semibold ${TONE[value]}`}>{value}</span>;
