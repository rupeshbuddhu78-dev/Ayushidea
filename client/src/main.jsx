import { lazy, StrictMode, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import './index.css';
import { SiteProvider } from './lib/site.jsx';
import { AccountProvider } from './lib/account.jsx';
import { Spinner } from './components/ui.jsx';
import Layout from './components/Layout.jsx';
import Home from './pages/Home.jsx';
import Bikes from './pages/Bikes.jsx';
import BikeDetails from './pages/BikeDetails.jsx';
import Booking from './pages/Booking.jsx';
import BookingSuccess from './pages/BookingSuccess.jsx';
import Auth from './pages/Auth.jsx';
import Patna from './pages/Patna.jsx';
import Policies from './pages/Policies.jsx';
import MyBookings from './pages/MyBookings.jsx';
import { About, Contact, NotFound, PolicyPage } from './pages/Simple.jsx';
const Admin = lazy(() => import('./admin/Admin.jsx'));

createRoot(document.getElementById('root')).render(
  <StrictMode><MotionConfig reducedMotion="user"><BrowserRouter><SiteProvider><AccountProvider><Suspense fallback={<Spinner />}><Routes>
    <Route path="/admin/*" element={<Admin />} />
    <Route element={<Layout />}>
      <Route index element={<Home />} />
      <Route path="bikes" element={<Bikes />} />
      <Route path="bikes/:slug" element={<BikeDetails />} />
      <Route path="booking/:bikeId" element={<Booking />} />
      <Route path="booking-success" element={<BookingSuccess />} />
      <Route path="my-bookings" element={<MyBookings />} />
      <Route path="login" element={<Auth />} />
      <Route path="signup" element={<Auth signup />} />
      <Route path="policies" element={<Policies />} />
      <Route path="bike-rental-patna" element={<Patna />} />
      <Route path="about" element={<About />} />
      <Route path="contact" element={<Contact />} />
      <Route path=":slug" element={<PolicyPage />} />
      <Route path="*" element={<NotFound />} />
    </Route>
  </Routes></Suspense></AccountProvider></SiteProvider></BrowserRouter></MotionConfig></StrictMode>,
);
