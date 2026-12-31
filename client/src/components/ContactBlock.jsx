import { Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { useSite } from '../lib/site.jsx';
import { phoneText, telHref, waHref } from '../lib/format.js';
import EnquiryForm from './EnquiryForm.jsx';

export default function ContactBlock({ as: H = 'h2' }) {
  const { site } = useSite();
  return <div className="grid gap-10 lg:grid-cols-[1fr_1.3fr]"><div><H className="h2">Talk to us</H><p className="mt-4 max-w-sm text-lg text-mute">Ask about a bike, your dates or a longer rental.</p>
    <div className="mt-6 flex flex-wrap gap-3">{site.phone && <a className="btn btn-hot" href={telHref(site.phone)}><Phone className="size-4" />Call {phoneText(site.phone)}</a>}{site.whatsapp && <a className="btn btn-line" target="_blank" rel="noreferrer" href={waHref(site.whatsapp, 'Hello, I want to rent a bike.')}><MessageCircle className="size-4" />WhatsApp</a>}</div>
    <div className="mt-6 space-y-3 text-zinc-300">{site.email && <p><a className="flex gap-3 break-all hover:text-ember" href={`mailto:${site.email}`}><Mail className="mt-1 size-4 shrink-0 text-hot" />{site.email}</a></p>}{site.address && <p className="flex gap-3"><MapPin className="mt-1 size-4 shrink-0 text-hot" />{site.address}</p>}{site.hours && <p className="flex gap-3"><Clock className="mt-1 size-4 shrink-0 text-hot" />{site.hours}</p>}</div>
  </div><EnquiryForm /></div>;
}
