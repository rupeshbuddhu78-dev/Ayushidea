import { TITLES } from '../../../shared/seo.js';
import { Link, useParams } from 'react-router-dom';
import { useApi } from '../lib/api.js';
import { useSite, useTitle } from '../lib/site.jsx';
import ContactBlock from '../components/ContactBlock.jsx';
import { Photo, Problem, Prose, Spinner } from '../components/ui.jsx';
export function About() {
  const { site } = useSite(); useTitle(TITLES['/about']); const img = site.heroImages[1] || site.heroImages[0];
  return <div className="wrap grid gap-10 pt-10 lg:grid-cols-2"><div><h1 className="h2 mb-6">About {site.name}</h1><Prose text={site.about} /><Link to="/bikes" className="btn btn-hot mt-8">See all bikes</Link></div>{img && <div><Photo src={img.url} alt="" className="aspect-[4/3] w-full rounded-xl" />{img.credit && <p className="mt-2 text-xs text-mute">Photo: {img.credit}</p>}</div>}</div>;
}
export function Contact() { useTitle(TITLES['/contact']); return <div className="wrap pt-10"><ContactBlock as="h1" /></div>; }
export function NotFound() { useTitle('Page not found'); return <div className="wrap py-24 text-center"><h1 className="h2">This road ends here</h1><p className="mt-3 text-mute">The page you opened does not exist.</p><Link to="/" className="btn btn-hot mt-6">Back to the bikes</Link></div>; }
export function PolicyPage() {
  const { slug } = useParams(), { data, error, status, reload } = useApi('/policies/' + encodeURIComponent(slug)); useTitle(data?.policy.title || '');
  if (status === 404) return <NotFound />; if (error) return <Problem text={error} retry={reload} />; if (!data) return <Spinner />;
  return <article className="wrap pt-10"><h1 className="h2 mb-8">{data.policy.title}</h1><Prose text={data.policy.body} /></article>;
}
