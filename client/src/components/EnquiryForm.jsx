import { useState } from 'react';
import { api } from '../lib/api.js';
import { Field, Note } from './ui.jsx';

export default function EnquiryForm() {
  const [state, set] = useState({});
  async function send(e) {
    e.preventDefault(); const form = e.currentTarget; set({ busy: true });
    try { await api('/enquiries', { method: 'POST', body: Object.fromEntries(new FormData(form)) }); form.reset(); set({ ok: 'Message sent. We will contact you on the number you gave.' }); } catch (x) { set({ error: x.message }); }
  }
  return <form onSubmit={send} className="card grid gap-4 p-6 sm:grid-cols-2">
    <Field label="Name" name="name" required maxLength={80} autoComplete="name" /><Field label="Your mobile number" name="mobile" type="tel" inputMode="numeric" required autoComplete="tel-national" />
    <Field className="sm:col-span-2" label="Email" name="email" type="email" required maxLength={120} autoComplete="email" /><Field className="sm:col-span-2" label="Message" name="message" as="textarea" rows={4} required maxLength={1500} />
    <div className="space-y-3 sm:col-span-2"><Note {...state} /><button className="btn btn-hot" disabled={state.busy}>{state.busy ? 'Sending' : 'Send message'}</button></div>
  </form>;
}
