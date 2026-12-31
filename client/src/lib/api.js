import { useCallback, useEffect, useRef, useState } from 'react';

export async function api(path, { method = 'GET', body } = {}) {
  let r;
  try {
    const form = body instanceof FormData;
    r = await fetch('/api' + path, { method, credentials: 'same-origin', headers: body && !form ? { 'Content-Type': 'application/json' } : undefined, body: form ? body : body && JSON.stringify(body) });
  } catch { throw new Error('No connection. Check your internet and try again'); }
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(data.error || 'Something went wrong. Please try again'), { status: r.status });
  return data;
}
// Loads a path and reloads when it changes. Late answers to an older path are dropped.
export function useApi(path) {
  const [state, set] = useState({ data: null, error: '', loading: !!path }), turn = useRef(0);
  const load = useCallback(async () => {
    if (!path) return; const mine = ++turn.current;
    set((s) => ({ ...s, loading: true, error: '' }));
    try { const data = await api(path); if (mine === turn.current) set({ data, error: '', loading: false }); }
    catch (e) { if (mine === turn.current) set({ data: null, error: e.message, status: e.status, loading: false }); }
  }, [path]);
  useEffect(() => { load(); return () => { turn.current++; }; }, [load]);
  return { ...state, reload: load };
}
export const query = (o) => { const p = new URLSearchParams(Object.entries(o).filter(([, v]) => v !== '' && v != null && v !== false)).toString(); return p ? '?' + p : ''; };
