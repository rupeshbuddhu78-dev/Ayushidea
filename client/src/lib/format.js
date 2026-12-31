export const inr = (n) => '₹' + Number(n || 0).toLocaleString('en-IN');
export const day = (d, o = { day: 'numeric', month: 'short', year: 'numeric' }) => new Date(d.length === 10 ? d + 'T00:00:00' : d).toLocaleDateString('en-IN', o);
export const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());
export const addDays = (d, n) => new Date(Date.parse(d) + n * 864e5).toISOString().slice(0, 10);
export const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
export const telHref = (n) => `tel:+91${n}`;
export const waHref = (n, text = '') => `https://wa.me/91${n}${text ? '?text=' + encodeURIComponent(text) : ''}`;
export const phoneText = (n) => `+91 ${n.slice(0, 5)} ${n.slice(5)}`;
export const PLANS = [['daily', 'Day'], ['weekly', 'Week'], ['monthly', 'Month']];
// Bookings made on this device, so My Bookings can list them. Nothing breaks if storage is blocked.
const KEY = 'my-bookings';
export const savedBookings = () => { try { const l = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(l) ? l.slice(0, 10) : []; } catch { return []; } };
const write = (l) => { try { localStorage.setItem(KEY, JSON.stringify(l)); } catch { /* storage is off */ } };
export const saveBooking = (b) => write([b, ...savedBookings().filter((x) => x.bookingId !== b.bookingId)].slice(0, 10));
export const forgetBooking = (id) => write(savedBookings().filter((x) => x.bookingId !== id));
