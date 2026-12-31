import { Link, Navigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Check, MessageCircle } from 'lucide-react';
import { useSite, useTitle } from '../lib/site.jsx';
import { day, waHref } from '../lib/format.js';
import BookingCard from '../components/BookingCard.jsx';
export default function BookingSuccess() {
  const b = useLocation().state?.booking, { site } = useSite(); useTitle('Booking request sent'); if (!b) return <Navigate to="/my-bookings" replace />;
  return <div className="wrap max-w-3xl pt-12"><motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 18 }} className="mb-5 grid size-16 place-items-center rounded-full bg-hot text-ink"><Check className="size-8" strokeWidth={3} /></motion.span><h1 className="h2">Request sent, {b.name.split(' ')[0]}</h1><p className="mb-8 mt-3 text-lg text-zinc-300">Keep your booking ID. We will check the request and confirm it. You can see the status under My bookings with this ID and your mobile number.</p><BookingCard b={b} />
    <div className="mt-6 flex flex-wrap gap-3"><Link className="btn btn-hot" to="/my-bookings">My bookings</Link>{site.whatsapp && <a className="btn btn-line" target="_blank" rel="noreferrer" href={waHref(site.whatsapp, `Hello, I sent booking request ${b.bookingId} for the ${b.bikeName}, ${day(b.from)} to ${day(b.to)}.`)}><MessageCircle className="size-4" />Tell us on WhatsApp</a>}</div></div>;
}
