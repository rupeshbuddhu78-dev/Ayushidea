import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, useApi } from '../lib/api.js';
import { Field, Note, Problem, Spinner } from '../components/ui.jsx';
import { Head } from './bits.jsx';
function Editor({ slug, onSaved }) {
  const { data, error, reload } = useApi('/policies/' + slug), [f, setF] = useState(null), [state, set] = useState({}); useEffect(() => { if (data) setF({ title: data.policy.title, body: data.policy.body }); }, [data]);
  if (error) return <Problem text={error} retry={reload} />; if (!f) return <Spinner />;
  async function save(e) { e.preventDefault(); set({ busy: true }); try { await api('/policies/' + slug, { method: 'PUT', body: f }); onSaved(); set({ ok: 'Saved' }); } catch (x) { set({ error: x.message }); } }
  return <form onSubmit={save} className="card space-y-4 p-5"><Field label="Title" required maxLength={120} value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /><Field label="Text" as="textarea" rows={20} maxLength={30000} value={f.body} onChange={(e) => setF({ ...f, body: e.target.value })} hint={'Start a line with "## " for a heading or "- " for a list item.'} /><Note {...state} /><div className="flex gap-3"><button className="btn btn-hot" disabled={state.busy}>Save</button><Link className="btn btn-line" to={'/' + slug} target="_blank">View page</Link></div></form>;
}
export default function Policies() {
  const { data, error, reload } = useApi('/policies'), [slug, setSlug] = useState('terms-and-conditions');
  if (error) return <Problem text={error} retry={reload} />; if (!data) return <Spinner />;
  return <><Head title="Policies" /><div className="grid gap-5 xl:grid-cols-[17rem_1fr]"><div className="card h-fit p-2">{data.policies.map((p) => <button key={p.slug} aria-pressed={p.slug === slug} onClick={() => setSlug(p.slug)} className={`block w-full rounded-lg px-3 py-2.5 text-left font-medium ${p.slug === slug ? 'bg-hot text-ink' : 'text-zinc-300 hover:bg-raise'}`}>{p.title}</button>)}</div><Editor key={slug} slug={slug} onSaved={reload} /></div></>;
}
