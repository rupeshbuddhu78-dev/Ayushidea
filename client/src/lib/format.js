export const inr = (n) => '₹' + Number(n || 0).toLocaleString('en-IN');
export const day = (d, o = { day: 'numeric', month: 'short', year: 'numeric' }) => new Date(d.length === 10 ? d + 'T00:00:00' : d).toLocaleDateString('en-IN', o);
export const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());
export const addDays = (d, n) => new Date(Date.parse(d) + n * 864e5).toISOString().slice(0, 10);
export const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
export const telHref = (n) => `tel:+91${n}`;
export const waHref = (n, text = '') => `https://wa.me/91${n}${text ? '?text=' + encodeURIComponent(text) : ''}`;
export const phoneText = (n) => `+91 ${n.slice(0, 5)} ${n.slice(5)}`;
export const PLANS = [['daily', 'Day'], ['weekly', 'Week'], ['monthly', 'Month']];
