import { useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../lib/api.js';
import { loginLink, nextPath, useAccount } from '../lib/account.jsx';
import { useSite, useTitle } from '../lib/site.jsx';
import { Field, Note, Spinner } from '../components/ui.jsx';

export default function Auth({ signup = false }) {
  const [sp] = useSearchParams(), next = nextPath(sp.get('next')), go = useNavigate(), { account, ready, setAccount } = useAccount(), { site } = useSite(), [state, set] = useState({}), booking = next.startsWith('/booking/');
  useTitle(signup ? 'Sign up' : 'Log in');
  if (!ready) return <Spinner />; if (account) return <Navigate to={next} replace />;
  async function send(e) {
    e.preventDefault(); const { again, ...body } = Object.fromEntries(new FormData(e.currentTarget)); if (signup && body.password !== again) return set({ error: 'The two passwords are not the same' });
    set({ busy: true }); try { const d = await api(signup ? '/account/signup' : '/account/login', { method: 'POST', body }); go(next, { replace: true }); setAccount(d.account); } catch (x) { set({ error: x.message }); }
  }
  const tab = (on) => `flex min-h-11 flex-1 items-center justify-center rounded-md font-semibold transition-colors ${on ? 'bg-hot text-ink' : 'text-zinc-300 hover:text-white'}`;
  return <div className="wrap max-w-lg pt-10"><h1 className="h2">{signup ? 'Create your account' : 'Log in'}</h1><p className="mb-6 mt-3 text-lg text-mute">{booking ? 'You need an account to book. Your bike and dates are kept.' : 'See all your bookings in one place.'}</p>
    <nav aria-label="Account" className="mb-5 flex rounded-lg border border-line bg-panel p-1"><Link replace to={loginLink(next, 'signup')} aria-current={signup ? 'page' : undefined} className={tab(signup)}>New customer</Link><Link replace to={loginLink(next)} aria-current={signup ? undefined : 'page'} className={tab(!signup)}>I have an account</Link></nav>
    <form key={signup ? 'signup' : 'login'} onSubmit={send} className="card space-y-4 p-6">
      {signup && <Field label="Full name, as on your licence" name="name" required maxLength={80} autoComplete="name" />}
      <Field label="Mobile number" name="mobile" type="tel" inputMode="numeric" required autoComplete="tel-national" />
      {signup && <Field label="Email" name="email" type="email" required autoComplete="email" />}
      <Field label="Password" name="password" type="password" required minLength={signup ? 8 : 1} autoComplete={signup ? 'new-password' : 'current-password'} hint={signup ? 'At least 8 characters' : ''} />
      {signup && <Field label="Password again" name="again" type="password" required autoComplete="new-password" />}
      <Note error={state.error} /><button className="btn btn-hot w-full" disabled={state.busy}>{state.busy ? 'Please wait' : signup ? 'Sign up' : 'Log in'}</button>
      {!signup && <p className="text-sm text-mute">Forgot your password? {site.phone || site.whatsapp ? 'Call or message us' : 'Contact us'} and we will set a new one for you. <Link to="/contact" className="text-ember underline">Contact</Link></p>}
    </form></div>;
}
