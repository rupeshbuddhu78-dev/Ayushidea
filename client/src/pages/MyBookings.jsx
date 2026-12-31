import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { api, query, useApi } from '../lib/api.js';
import { loginLink, useAccount } from '../lib/account.jsx';
import { useTitle } from '../lib/site.jsx';
import { phoneText } from '../lib/format.js';
import BookingCard from '../components/BookingCard.jsx';
import { Dialog, Empty, Field, Note, Pager, Problem, Spinner } from '../components/ui.jsx';

function Password({ onClose }) {
  const [state, set] = useState({});
  async function send(e) { e.preventDefault(); const f = Object.fromEntries(new FormData(e.currentTarget)); if (f.password !== f.again) return set({ error: 'The two new passwords are not the same' }); set({ busy: true }); try { await api('/account/password', { method: 'POST', body: { old: f.old, password: f.password } }); set({ ok: 'Password changed. Other devices are logged out.' }); } catch (x) { set({ error: x.message }); } }
  return <Dialog title="Change password" onClose={onClose}><form onSubmit={send} className="space-y-4"><Field label="Old password" name="old" type="password" required autoComplete="current-password" /><Field label="New password" name="password" type="password" required minLength={8} autoComplete="new-password" hint="At least 8 characters" /><Field label="New password again" name="again" type="password" required autoComplete="new-password" /><Note {...state} />{!state.ok && <button className="btn btn-hot" disabled={state.busy}>Change password</button>}</form></Dialog>;
}
export default function MyBookings() {
  const { account, ready, logout } = useAccount(), [page, setPage] = useState(1), [pw, setPw] = useState(false), [err, setErr] = useState(''), { data, error, reload } = useApi(account ? '/account/bookings' + query({ page }) : null);
  useTitle('My bookings'); if (!ready) return <Spinner />; if (!account) return <Navigate to={loginLink('/my-bookings')} replace />;
  return <div className="wrap max-w-4xl pt-10"><h1 className="h2">My bookings</h1>
    <div className="card mb-8 mt-6 flex flex-wrap items-center justify-between gap-4 p-5"><div className="min-w-0"><p className="text-lg font-semibold">{account.name}</p><p className="break-words text-mute">{phoneText(account.mobile)}, {account.email}</p></div><div className="flex flex-wrap gap-2"><button className="btn btn-line btn-sm" onClick={() => setPw(true)}>Change password</button><button className="btn btn-line btn-sm" onClick={() => logout().catch((e) => setErr(e.message))}>Log out</button></div></div><Note error={err} />
    {error ? <Problem text={error} retry={reload} /> : !data ? <Spinner /> : !data.items.length ? <Empty title="No bookings yet"><p>Every bike you book appears here with its status.</p><Link to="/bikes" className="btn btn-hot mt-5">Choose a bike</Link></Empty> : <div className="space-y-5">{data.items.map((b) => <BookingCard key={b.bookingId} b={b} />)}</div>}
    <Pager page={data?.page} pages={data?.pages} onPage={(p) => { setPage(p); window.scrollTo({ top: 0 }); }} />{pw && <Password onClose={() => setPw(false)} />}</div>;
}
