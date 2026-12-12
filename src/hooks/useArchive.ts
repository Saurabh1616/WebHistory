import { useEffect, useState } from 'react';
import { getArchiveSummary, getClosestSnapshot, getYearSnapshots } from '../services/waybackService';
import { ArchiveError, type ArchiveSummary, type Snapshot } from '../types';

export interface AsyncState<T> {
  data: T | null;
  loading: boolean;
  error: ArchiveError | null;
}

function toArchiveError(err: unknown): ArchiveError {
  return err instanceof ArchiveError ? err : new ArchiveError('api', (err as Error)?.message || 'Something went wrong.');
}

/**
 * Generic abortable loader keyed on `deps`. Pass `null` as the loader to stay idle.
 * State is tagged with the deps key it belongs to, so a change of inputs reports
 * `loading` immediately (no one-frame flash of stale or empty data).
 */
function useAsync<T>(loader: ((signal: AbortSignal) => Promise<T>) | null, deps: unknown[], retryKey = 0): AsyncState<T> {
  const key = JSON.stringify([...deps, retryKey, !!loader]);
  const [state, setState] = useState<AsyncState<T> & { key: string }>({ data: null, loading: false, error: null, key: '' });

  useEffect(() => {
    if (!loader) {
      setState({ data: null, loading: false, error: null, key });
      return;
    }
    const ctrl = new AbortController();
    setState({ data: null, loading: true, error: null, key });
    loader(ctrl.signal)
      .then((data) => !ctrl.signal.aborted && setState({ data, loading: false, error: null, key }))
      .catch((err) => {
        if (ctrl.signal.aborted || (err as Error).name === 'AbortError') return;
        setState({ data: null, loading: false, error: toArchiveError(err), key });
      });
    return () => ctrl.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  if (state.key !== key) return { data: null, loading: !!loader, error: null };
  return { data: state.data, loading: state.loading, error: state.error };
}

export function useArchiveSummary(url: string | null, retryKey = 0) {
  return useAsync<ArchiveSummary>(url ? (s) => getArchiveSummary(url, s) : null, [url], retryKey);
}

export function useYearSnapshots(url: string | null, year: number | null, retryKey = 0) {
  return useAsync<Snapshot[]>(url && year ? (s) => getYearSnapshots(url, year, s) : null, [url, year], retryKey);
}

export function useClosestSnapshot(url: string | null, timestamp: string | undefined) {
  return useAsync<Snapshot | null>(url ? (s) => getClosestSnapshot(url, timestamp, s) : null, [url, timestamp]);
}
