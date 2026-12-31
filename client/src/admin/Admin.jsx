import { useEffect, useState } from 'react';
import { Link, Navigate, NavLink, Route, Routes, useNavigate } from 'react-router-dom';
import { Bike, ClipboardList, FileText, Inbox, KeyRound, LayoutDashboard, LogOut, Menu, Settings, Users, X } from 'lucide-react';
import { api } from '../lib/api.js';
import { useSite, useTitle } from '../lib/site.jsx';
import { Dialog, Field, Note, Problem, Spinner } from '../components/ui.jsx';
import Dashboard from './Dashboard.jsx';
import Bikes from './Bikes.jsx';
import BikeForm from './BikeForm.jsx';
import Bookings from './Bookings.jsx';
import { Customers, Enquiries } from './People.jsx';
import SiteSettings from './SiteSettings.jsx';
import Policies from './Policies.jsx';

const LINKS = [['dashboard', 'Dashboard', LayoutDashboard], ['bikes', 'Bikes', Bike], ['bookings', 'Bookings', ClipboardList], ['customers', 'Customers', Users], ['enquiries', 'Enquiries', Inbox], ['settings', 'Website', Settings], ['policies', 'Policies', FileText]];

function Login({ setup, onDone }) {
  const [state, set] = useState({}); useTitle('Admin login');
  async function send(e) {
    e.preventDefault(); const f = Object.fromEntries(new FormData(e.currentTarget)); if (setup && f.password !== f.again) return set({ error: 'The two passwords are not the same' });
    set({ busy: true }); try { await api(setup ? '/auth/setup' : '/auth/login', { method: 'POST', body: { mobile: f.mobile, password: f.password } }); onDone(); } catch (x) { set({ error: x.message }); }
  }
  return <div className="grid min-h-dvh place-items-center p-5"><form onSubmit={send} className="card w-full max-w-md space-y-5 p-7"><div><h1 className="text-4xl font-bold">{setup ? 'Create the admin account' : 'Admin login'}</h1>{setup && <p className="mt-2 text-mute">This can be done once. Log in later with this mobile number and password.</p>}</div>
    <Field label="Mobile number" name="mobile" type="tel" inputMode="numeric" required autoComplete="username" /><Field label="Password" name="password" type="password" required minLength={setup ? 8 : 1} autoComplete={setup ? 'new-password' : 'current-password'} hint={setup ? 'At least 8 characters' : ''} />{setup && <Field label="Password again" name="again" type="password" required autoComplete="new-password" />}
    <Note error={state.error} /><button className="btn btn-hot w-full" disabled={state.busy}>{setup ? 'Create account' : 'Log in'}</button><p><Link to="/" className="text-mute hover:text-ember">Back to the website</Link></p></form></div>;
}
function Password({ onClose }) {
  const [state, set] = useState({});
  async function send(e) { e.preventDefault(); const f = Object.fromEntries(new FormData(e.currentTarget)); if (f.password !== f.again) return set({ error: 'The two new passwords are not the same' }); set({ busy: true }); try { await api('/auth/password', { method: 'POST', body: { old: f.old, password: f.password } }); set({ ok: 'Password changed. Other devices are logged out.' }); } catch (x) { set({ error: x.message }); } }
  return <Dialog title="Change password" onClose={onClose}><form onSubmit={send} className="space-y-4"><Field label="Old password" name="old" type="password" required autoComplete="current-password" /><Field label="New password" name="password" type="password" required minLength={8} autoComplete="new-password" hint="At least 8 characters" /><Field label="New password again" name="again" type="password" required autoComplete="new-password" /><Note {...state} />{!state.ok && <button className="btn btn-hot" disabled={state.busy}>Change password</button>}</form></Dialog>;
}
export default function Admin() {
  const [me, setMe] = useState(null), [error, setError] = useState(''), [open, setOpen] = useState(false), [pw, setPw] = useState(false), { site } = useSite(), go = useNavigate();
  const load = () => { setError(''); return api('/auth/me').then(setMe, (e) => setError(e.message)); };
  useEffect(() => { load(); }, []);
  if (error) return <Problem text={error} retry={load} />; if (!me) return <Spinner />;
  if (!me.admin) return <Login setup={me.setup} onDone={() => load().then(() => go('/admin/dashboard'))} />;
  const item = 'flex min-h-11 w-full items-center gap-3 rounded-lg px-3 font-medium transition-colors';
  return <div className="min-h-dvh lg:grid lg:grid-cols-[15rem_1fr]">
    <aside className="z-30 border-b border-line bg-panel lg:sticky lg:top-0 lg:h-dvh lg:overflow-y-auto lg:border-b-0 lg:border-r"><div className="flex items-center justify-between p-4"><Link to="/" className="truncate font-display text-2xl font-extrabold italic hover:text-ember">{site.name}</Link><button className="btn btn-line btn-sm lg:hidden" aria-expanded={open} aria-label="Menu" onClick={() => setOpen(!open)}>{open ? <X className="size-5" /> : <Menu className="size-5" />}</button></div>
      <nav aria-label="Admin" className={`${open ? 'block' : 'hidden'} space-y-1 px-3 pb-4 lg:block`}>{LINKS.map(([to, t, I]) => <NavLink key={to} to={`/admin/${to}`} onClick={() => setOpen(false)} className={({ isActive }) => `${item} ${isActive ? 'bg-hot text-ink' : 'text-zinc-300 hover:bg-raise'}`}><I className="size-5" />{t}</NavLink>)}
        <div className="!mt-4 border-t border-line pt-3"><button className={item + ' text-zinc-300 hover:bg-raise'} onClick={() => setPw(true)}><KeyRound className="size-5" />Password</button><button className={item + ' text-zinc-300 hover:bg-raise'} onClick={async () => { await api('/auth/logout', { method: 'POST' }).catch(() => {}); await load(); go('/admin/login'); }}><LogOut className="size-5" />Log out</button></div></nav></aside>
    <main className="min-w-0 p-4 pb-16 sm:p-8"><Routes>
      <Route path="dashboard" element={<Dashboard />} /><Route path="bikes" element={<Bikes />} /><Route path="bikes/add" element={<BikeForm key="new" />} /><Route path="bikes/edit/:id" element={<BikeForm />} />
      <Route path="bookings" element={<Bookings />} /><Route path="customers" element={<Customers />} /><Route path="enquiries" element={<Enquiries />} /><Route path="settings" element={<SiteSettings />} /><Route path="policies" element={<Policies />} /><Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
    </Routes></main>{pw && <Password onClose={() => setPw(false)} />}</div>;
}
