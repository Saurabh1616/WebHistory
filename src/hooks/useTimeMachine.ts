import { useMemo } from 'react';
import { useArchiveSummary, useClosestSnapshot, useYearSnapshots } from './useArchive';
import { nearestSnapshot, nearestYear } from '../services/waybackService';
import type { Snapshot } from '../types';
import { tsToDate } from '../utils/time';

/**
 * Resolves (url, requested year, optional exact timestamp / target date) into
 * real archive data: the year summary, the effective year (nearest archived
 * year if the requested one has no captures), that year's daily snapshots,
 * and the snapshot to display.
 */
export function useTimeMachine(url: string | null, requestedYear: number, ts: string | null, targetDate: string | null, retryKey = 0) {
  const summary = useArchiveSummary(url, retryKey);

  const effectiveYear = useMemo(() => {
    if (!summary.data) return null;
    return summary.data.years.some((y) => y.year === requestedYear) ? requestedYear : nearestYear(summary.data, requestedYear);
  }, [summary.data, requestedYear]);

  const snapshots = useYearSnapshots(summary.data ? url : null, effectiveYear, retryKey);
  const listEmpty = !!snapshots.data && snapshots.data.length === 0;
  // Fallback when CDX has no non-error captures that year: ask the availability API.
  const fallback = useClosestSnapshot(listEmpty && url && effectiveYear ? url : null, effectiveYear ? `${effectiveYear}0701` : undefined);

  const current: Snapshot | null = useMemo(() => {
    const list = snapshots.data;
    if (!list || !effectiveYear || snapshots.loading) return null;
    if (list.length === 0) return fallback.data ?? null;
    if (ts && ts.startsWith(String(effectiveYear))) {
      // Exact capture if we know it, otherwise snap to the nearest real capture (never invent one).
      return list.find((s) => s.timestamp === ts) ?? nearestSnapshot(list, tsToDate(ts));
    }
    let target: Date;
    if (targetDate && targetDate.startsWith(String(effectiveYear))) target = new Date(`${targetDate}T12:00:00Z`);
    else if (effectiveYear === new Date().getUTCFullYear()) target = new Date();
    else target = new Date(Date.UTC(effectiveYear, 6, 1));
    return nearestSnapshot(list, target);
  }, [snapshots.data, snapshots.loading, effectiveYear, ts, targetDate, fallback.data]);

  return {
    summary,
    effectiveYear,
    yearShifted: effectiveYear !== null && effectiveYear !== requestedYear,
    snapshots,
    current,
    resolving: summary.loading || snapshots.loading || fallback.loading,
  };
}
