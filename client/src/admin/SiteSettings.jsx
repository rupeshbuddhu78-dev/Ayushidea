import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { api, useApi } from '../lib/api.js';
import { useSite } from '../lib/site.jsx';
import { Field, Note, Problem, Spinner } from '../components/ui.jsx';
import Photos from './Photos.jsx';
import { Head } from './bits.jsx';
const Part = ({ title, children }) => <section className="card p-5"><h2 className="mb-4 text-2xl font-bold">{title}</h2><div className="grid gap-4 sm:grid-cols-2">{children}</div></section>;
function Rows({ rows, a, b, labels, add, onChange }) {
  const edit = (i, k) => (e) => onChange(rows.map((r, j) => (j === i ? { ...r, [k]: e.target.value } : r)));
  return <div className="space-y-4 sm:col-span-2">{rows.map((r, i) => <div key={i} className="grid grid-cols-[1fr_auto] gap-3 rounded-lg bg-raise p-4"><div className="space-y-3"><Field label={labels[0]} value={r[a]} onChange={edit(i, a)} required /><Field label={labels[1]} as="textarea" rows={2} value={r[b]} onChange={edit(i, b)} required /></div><button type="button" className="self-start p-2 hover:text-red-300" aria-label={`Remove ${labels[0].toLowerCase()} ${i + 1}`} onClick={() => onChange(rows.filter((_, j) => j !== i))}><Trash2 className="size-5" /></button></div>)}<button type="button" className="btn btn-line" onClick={() => onChange([...rows, { [a]: '', [b]: '' }])}><Plus className="size-4" />{add}</button></div>;
}
export default function SiteSettings() {
  const { data, error, reload } = useApi('/settings'), { data: store } = useApi('/settings/storage'), live = useSite(), [f, setF] = useState(null), [state, set] = useState({}); useEffect(() => { if (data) setF(data.settings); }, [data]);
  if (error) return <Problem text={error} retry={reload} />; if (!f) return <Spinner />;
  const put = (k, v) => { setF((o) => ({ ...o, [k]: v })); set({}); }, bind = (k) => ({ value: f[k] || '', onChange: (e) => put(k, e.target.value) }), sub = (g, k) => ({ value: f[g]?.[k] || '', onChange: (e) => put(g, { ...f[g], [k]: e.target.value }) });
  async function save(e) { e.preventDefault(); set({ busy: true }); try { const r = await api('/settings', { method: 'PUT', body: f }); setF(r.settings); await live.reload(); set({ ok: 'Saved. The website shows the changes now.' }); } catch (x) { set({ error: x.message }); } }
  return <form onSubmit={save} className="max-w-4xl space-y-5"><Head title="Website" />{store && !store.cloudinary && <Note error="Photo upload is off until the three CLOUDINARY settings are added in the hosting settings. Photo links work." />}
    <Part title="Name and logo"><Field label="Website name" required maxLength={60} {...bind('name')} /><div className="sm:col-span-2"><Photos label="Logo" hint="Leave empty to use the default icon." max={1} images={f.logo ? [{ url: f.logo, publicId: '', credit: '' }] : []} onChange={(l) => put('logo', l[0]?.url || '')} /></div></Part>
    <Part title="Top of the homepage"><Field label="Heading" required maxLength={120} {...bind('heroTitle')} hint="The second sentence is shown in orange" /><Field label="Text" maxLength={300} {...bind('heroText')} /><div className="sm:col-span-2"><Photos label="Hero photos" hint="The first is behind the heading, the second is on the About page. Wide photos work best." max={6} images={f.heroImages} onChange={(l) => put('heroImages', l)} /></div><Field label="Banner text" maxLength={160} {...sub('banner', 'text')} hint="A thin orange strip at the top. Empty means no banner." /><Field label="Banner link" {...sub('banner', 'link')} hint="For example /bikes" /></Part>
    <Part title="Contact"><Field label="Phone number" type="tel" {...bind('phone')} hint="10 digits. Turns on the call buttons." /><Field label="WhatsApp number" type="tel" {...bind('whatsapp')} hint="10 digits. Turns on the WhatsApp buttons." /><Field label="Email" type="email" {...bind('email')} /><Field label="Opening hours" {...bind('hours')} /><Field className="sm:col-span-2" label="Address" as="textarea" rows={2} maxLength={300} {...bind('address')} /></Part>
    <Part title="Social links">{['instagram', 'facebook', 'youtube', 'x'].map((k) => <Field key={k} label={{ instagram: 'Instagram', facebook: 'Facebook', youtube: 'YouTube', x: 'X' }[k]} type="url" placeholder="https://" {...sub('social', k)} />)}</Part>
    <Part title="About page"><Field className="sm:col-span-2" label="About text" as="textarea" rows={6} maxLength={5000} {...bind('about')} /></Part><Part title="Questions and answers"><Rows rows={f.faqs} a="q" b="a" labels={['Question', 'Answer']} add="Add question" onChange={(v) => put('faqs', v)} /></Part>
    <Part title="Customer reviews"><p className="text-mute sm:col-span-2">Add words from real customers, with their permission. The section stays hidden while this is empty.</p><Rows rows={f.testimonials} a="name" b="text" labels={['Name', 'Review']} add="Add review" onChange={(v) => put('testimonials', v)} /></Part>
    <div className="sticky bottom-3 space-y-3 rounded-xl border border-line bg-ink/90 p-3 backdrop-blur"><Note error={state.error} ok={state.ok} /><button className="btn btn-hot" disabled={state.busy}>{state.busy ? 'Saving' : 'Save changes'}</button></div></form>;
}
