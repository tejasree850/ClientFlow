import { useCallback, useEffect, useRef, useState } from 'react';

/** Fetch helper with loading/error state that refreshes when the tab regains focus
 *  (so records Claude just created show up without a manual reload). */
export function useData(fetcher, deps = []) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;

  const load = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      setData(await fetcherRef.current());
      setError(null);
    } catch (e) {
      setError(e);
    } finally {
      setLoading(false);
    }
  }, []);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { load(); }, deps);

  useEffect(() => {
    const onFocus = () => document.visibilityState === 'visible' && load(true);
    const timer = setInterval(() => document.visibilityState === 'visible' && load(true), 15000);
    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onFocus);
    return () => {
      clearInterval(timer);
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onFocus);
    };
  }, [load]);

  return { data, error, loading, reload: load, setData };
}
