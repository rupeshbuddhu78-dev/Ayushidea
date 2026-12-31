import { TITLES } from '../../../shared/seo.js';
import { useApi } from '../lib/api.js';
import { useTitle } from '../lib/site.jsx';
import { Problem, Prose, Spinner } from '../components/ui.jsx';
import { ChevronDown } from 'lucide-react';

// All rules on one page: the main rules are open, every other policy opens on a tap.
export default function Policies() {
  useTitle(TITLES['/policies']); const { data, error, reload } = useApi('/policies?full=1');
  if (error) return <Problem text={error} retry={reload} />; if (!data) return <Spinner />;
  const rules = data.policies.find((p) => p.slug === 'rental-rules'), rest = data.policies.filter((p) => p !== rules);
  return <div className="wrap pt-10"><h1 className="h2">Rules and policies</h1><p className="mb-8 mt-3 max-w-xl text-lg text-mute">Read these before you book. They apply to every rental.</p>
    {rules && <section aria-label={rules.title} className="card border-hot/60 p-6 sm:p-8 [&_h2]:text-ember"><Prose text={rules.body} /></section>}
    <h2 className="mb-3 mt-14 text-3xl font-bold">All policies in detail</h2><div className="divide-y divide-line border-y border-line">{rest.map((p) => <details key={p.slug} className="group"><summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-xl font-semibold hover:text-ember">{p.title}<ChevronDown className="size-5 shrink-0 text-hot transition-transform group-open:rotate-180" /></summary><div className="pb-8"><Prose text={p.body} /></div></details>)}</div></div>;
}
