import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { api } from './api.js';

const Account = createContext({ account: null, ready: false });
export const useAccount = () => useContext(Account);
export function AccountProvider({ children }) {
  const [account, setAccount] = useState(null), [ready, setReady] = useState(false);
  useEffect(() => { api('/account/me').then((d) => setAccount(d.account), () => {}).finally(() => setReady(true)); }, []);
  const value = useMemo(() => ({ account, ready, setAccount, logout: async () => { await api('/account/logout', { method: 'POST' }); setAccount(null); } }), [account, ready]);
  return <Account.Provider value={value}>{children}</Account.Provider>;
}
// Where to go after logging in. Only paths on this website are accepted.
export const nextPath = (v) => (/^\/(?![/\\])/.test(v || '') ? v : '/my-bookings');
export const loginLink = (path, page = 'login') => `/${page}?next=${encodeURIComponent(path)}`;
