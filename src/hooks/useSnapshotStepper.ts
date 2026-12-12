import { useCallback, useState } from 'react';
import { getYearSnapshots } from '../services/waybackService';
import type { ArchiveSummary, Snapshot } from '../types';
import { yearOf } from '../utils/time';

/**
 * Previous/next snapshot navigation. Steps within the loaded year's list and,
 * at either end, crosses into the adjacent archived year by fetching its list.
 */
export function useSnapshotStepper(
  url: string | null,
  summary: ArchiveSummary | null,
  snapshots: Snapshot[] | null,
  current: Snapshot | null,
  onGo: (snapshot: Snapshot) => void,
) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const idx = current && snapshots ? snapshots.findIndex((s) => s.timestamp === current.timestamp) : -1;
  const curYear = current ? yearOf(current.timestamp) : null;
  const years = summary?.years.map((y) => y.year) ?? [];

  const canPrev = !!current && (idx > 0 || years.some((y) => curYear !== null && y < curYear));
  const canNext = !!current && ((snapshots !== null && idx > -1 && idx < snapshots.length - 1) || years.some((y) => curYear !== null && y > curYear));

  const step = useCallback(
    async (dir: 1 | -1) => {
      if (!url || !current || !snapshots) return;
      setError(null);
      const i = snapshots.findIndex((s) => s.timestamp === current.timestamp);
      if (i > -1 && snapshots[i + dir]) {
        onGo(snapshots[i + dir]);
        return;
      }
      const y = yearOf(current.timestamp);
      const candidates = (summary?.years.map((x) => x.year) ?? []).filter((x) => (dir === 1 ? x > y : x < y));
      if (dir === -1) candidates.reverse();
      setBusy(true);
      try {
        // Some years only contain error captures (filtered out); try a few.
        for (const target of candidates.slice(0, 4)) {
          const list = await getYearSnapshots(url, target);
          if (list.length) {
            onGo(dir === 1 ? list[0] : list[list.length - 1]);
            return;
          }
        }
        setError('No further loadable snapshots in that direction.');
      } catch (e) {
        setError((e as Error).message);
      } finally {
        setBusy(false);
      }
    },
    [url, current, snapshots, summary, onGo],
  );

  return { prev: () => step(-1), next: () => step(1), canPrev, canNext, busy, error, index: idx };
}
