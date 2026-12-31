import { useEffect, useState } from 'react';
import { api } from '../lib/api.js';
import { useTitle } from '../lib/site.jsx';
import { forgetBooking, saveBooking, savedBookings } from '../lib/format.js';
import BookingCard from '../components/BookingCard.jsx';
import { Field, Note } from '../components/ui.jsx';
const find = (body) => api('/bookings/lookup', { method: 'POST', body }).then((d) => d.booking);
export default function MyBookings() {
  useTitle('My bookings'); const [list, setList] = useState([]), [state, set] = useState({});
  useEffect(() => { let on = true; Promise.allSettled(savedBookings().map(find)).then((r) => on && setList((l) => [...l, ...r.filter((x) => x.value && !l.some((y) => y.bookingId === x.value.bookingId)).map((x) => x.value)])); return () => { on = false; }; }, []);
  async function look(e) { e.preventDefault(); const f = Object.fromEntries(new FormData(e.currentTarget)); set({ busy: true }); try { const b = await find(f); saveBooking({ bookingId: b.bookingId, mobile: f.mobile }); setList((l) => [b, ...l.filter((x) => x.bookingId !== b.bookingId)]); set({}); } catch (x) { set({ error: x.message }); } }
  return <div className="wrap max-w-4xl pt-10"><h1 className="h2">My bookings</h1><p className="mb-6 mt-3 text-lg text-mute">Enter your booking ID and the mobile number you booked with.</p>
    <form onSubmit={look} className="card mb-8 grid items-end gap-4 p-5 sm:grid-cols-[1fr_1fr_auto]"><Field label="Booking ID" name="bookingId" required placeholder="BK..." autoCapitalize="characters" /><Field label="Mobile number" name="mobile" type="tel" inputMode="numeric" required /><button className="btn btn-hot" disabled={state.busy}>Find booking</button><div className="sm:col-span-3"><Note error={state.error} /></div></form>
    <div className="space-y-5">{list.map((b) => <BookingCard key={b.bookingId} b={b}><button className="text-sm text-mute hover:text-ember" onClick={() => { forgetBooking(b.bookingId); setList(list.filter((x) => x !== b)); }}>Hide on this device</button></BookingCard>)}</div></div>;
}
