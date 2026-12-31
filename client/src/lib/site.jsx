import { createContext, useContext, useEffect, useMemo } from 'react';
import { useApi } from './api.js';

const EMPTY = { name: '', logo: '', heroTitle: 'Bike On Rent In Patna. Own The Road.', heroText: '', heroImages: [], banner: { text: '', link: '' }, phone: '', whatsapp: '', email: '', address: '', hours: '', social: {}, about: '', faqs: [], testimonials: [] };
const Site = createContext({ site: EMPTY });
export const useSite = () => useContext(Site);
export function SiteProvider({ children }) {
  const { data, error, loading, reload } = useApi('/settings'), site = data?.settings ? { ...EMPTY, ...data.settings } : EMPTY;
  const value = useMemo(() => ({ site, loading, error, reload }), [data, loading, error, reload]);
  return <Site.Provider value={value}>{children}</Site.Provider>;
}
export function useTitle(title) {
  const { site } = useSite();
  useEffect(() => { if (title && site.name) document.title = `${title} | ${site.name}`; }, [title, site.name]);
}
