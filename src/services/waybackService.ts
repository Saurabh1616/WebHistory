import { ArchiveError, type ArchiveSummary, type Snapshot, type YearSummary } from '../types';
import { normalizeUrl } from '../utils/url';
import { tsToDate } from '../utils/time';

/**
 * Thin client for the Internet Archive Wayback Machine.
 *
 *  - /api/sparkline -> https://web.archive.org/__wb/sparkline  (captures per month, used by the Wayback calendar UI)
 *  - /api/cdx       -> https://web.archive.org/cdx/search/cdx  (the CDX index, documented API)
 *  - /api/available -> https://archive.org/wayback/available     (closest-snapshot lookup, documented API)
 *
 * All three are proxied same-origin (vite.config.ts in dev, vercel.json in prod)
 * because CDX and sparkline do not send CORS headers.
 */

const TIMEOUT_MS = 20_000;
const CACHE_TTL_MS = 60 * 60 * 1000;
const memoryCache = new Map<string, { at: number; data: unknown }>();
const inflight = new Map<string, Promise<unknown>>();

function readCache<T>(key: string): T | undefined {
  const hit = memoryCache.get(key);
  if (hit && Date.now() - hit.at < CACHE_TTL_MS) return hit.data as T;
  try {
    const raw = sessionStorage.getItem(`itm:${key}`);
    if (raw) {
      const parsed = JSON.parse(raw) as { at: number; data: T };
      if (Date.now() - parsed.at < CACHE_TTL_MS) {
        memoryCache.set(key, parsed);
        return parsed.data;
      }
    }
  } catch {
    /* storage unavailable – ignore */
  }
  return undefined;
}

function writeCache(key: string, data: unknown) {
  const entry = { at: Date.now(), data };
  memoryCache.set(key, entry);
  try {
    sessionStorage.setItem(`itm:${key}`, JSON.stringify(entry));
  } catch {
    /* quota exceeded – memory cache still works */
  }
}

async function fetchJson<T>(path: string, params: Record<string, string>, signal?: AbortSignal, retries = 1): Promise<T> {
  const qs = new URLSearchParams(params).toString();
  const key = `${path}?${qs}`;
  const cached = readCache<T>(key);
  if (cached !== undefined) return cached;
  // Requests are shared between callers, so a caller's abort only detaches that
  // caller; the underlying request keeps running (bounded by the timeout).
  const withAbort = (p: Promise<T>): Promise<T> => {
    if (!signal) return p;
    if (signal.aborted) return Promise.reject(new DOMException('Aborted', 'AbortError'));
    return new Promise<T>((resolve, reject) => {
      const onAbort = () => reject(new DOMException('Aborted', 'AbortError'));
      signal.addEventListener('abort', onAbort, { once: true });
      p.then(resolve, reject).finally(() => signal.removeEventListener('abort', onAbort));
    });
  };
  if (inflight.has(key)) return withAbort(inflight.get(key) as Promise<T>);

  const run = async (): Promise<T> => {
    for (let attempt = 0; ; attempt++) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort('timeout'), TIMEOUT_MS);
      try {
        // The Archive rejects proxied requests carrying a foreign Referer (HTTP 498), so never send one.
        const res = await fetch(key, { signal: controller.signal, referrerPolicy: 'no-referrer', credentials: 'omit', headers: { Accept: 'application/json' } });
        if (!res.ok) {
          if (res.status >= 500 && attempt < retries) continue;
          if (res.status === 429) throw new ArchiveError('api', 'The Internet Archive is rate-limiting requests. Wait a moment and try again.');
          throw new ArchiveError('api', `The Internet Archive responded with HTTP ${res.status}.`);
        }
        const text = await res.text();
        const data = (text.trim() ? JSON.parse(text) : []) as T;
        writeCache(key, data);
        return data;
      } catch (err) {
        if (err instanceof ArchiveError) throw err;
        if (controller.signal.aborted) {
          if (attempt < retries) continue;
          throw new ArchiveError('timeout', 'The Internet Archive took too long to respond. It may be under heavy load — try again.');
        }
        if (err instanceof SyntaxError) throw new ArchiveError('api', 'The Internet Archive returned an unexpected response.');
        if (attempt < retries) continue;
        throw new ArchiveError('network', 'Could not reach the Internet Archive. Check your connection and try again.');
      } finally {
        clearTimeout(timer);
      }
    }
  };

  const p = run().finally(() => inflight.delete(key));
  inflight.set(key, p);
  return withAbort(p);
}

function requireUrl(input: string): string {
  const url = normalizeUrl(input);
  if (!url) throw new ArchiveError('invalid-url', `"${input}" doesn't look like a valid website address.`);
  return url;
}

interface SparklineResponse {
  years: Record<string, number[]>;
  first_ts: string | null;
  last_ts: string | null;
}

/** Capture counts for every archived year of a URL. */
export async function getArchiveSummary(input: string, signal?: AbortSignal): Promise<ArchiveSummary> {
  const url = requireUrl(input);
  let years: YearSummary[] = [];
  let first: string | null = null;
  let last: string | null = null;

  try {
    const data = await fetchJson<SparklineResponse>('/api/sparkline', { output: 'json', url, collection: 'web' }, signal);
    years = Object.entries(data.years ?? {})
      .map(([y, months]) => ({ year: Number(y), months, captures: months.reduce((a, b) => a + b, 0) }))
      .filter((y) => y.captures > 0)
      .sort((a, b) => a.year - b.year);
    first = data.first_ts;
    last = data.last_ts;
  } catch (err) {
    if ((err as Error).name === 'AbortError') throw err;
    // Fallback: the documented CDX API, one row per captured month.
    const rows = await fetchJson<string[][]>(
      '/api/cdx',
      { url, output: 'json', fl: 'timestamp', collapse: 'timestamp:6', filter: '!statuscode:[45]..' },
      signal,
    );
    const byYear = new Map<number, number[]>();
    for (const [ts] of rows.slice(1)) {
      const y = Number(ts.slice(0, 4));
      const m = Number(ts.slice(4, 6)) - 1;
      const arr = byYear.get(y) ?? new Array(12).fill(0);
      arr[m] += 1;
      byYear.set(y, arr);
    }
    years = [...byYear.entries()]
      .map(([year, months]) => ({ year, months, captures: months.reduce((a, b) => a + b, 0) }))
      .sort((a, b) => a.year - b.year);
    first = rows[1]?.[0] ?? null;
    last = rows.at(-1)?.[0] ?? null;
  }

  if (years.length === 0) {
    throw new ArchiveError('not-archived', `The Wayback Machine has no captures of ${url}.`);
  }
  return { url, years, firstTimestamp: first, lastTimestamp: last, totalCaptures: years.reduce((a, y) => a + y.captures, 0) };
}

/** One snapshot per captured day for the given year (non-error captures only). */
export async function getYearSnapshots(input: string, year: number, signal?: AbortSignal): Promise<Snapshot[]> {
  const url = requireUrl(input);
  const rows = await fetchJson<string[][]>(
    '/api/cdx',
    {
      url,
      output: 'json',
      fl: 'timestamp,original,statuscode',
      from: String(year),
      to: String(year),
      collapse: 'timestamp:8',
      filter: '!statuscode:[45]..',
      limit: '400',
    },
    signal,
  );
  return rows.slice(1).map(([timestamp, original, status]) => ({ timestamp, original, status }));
}

interface AvailabilityResponse {
  archived_snapshots?: { closest?: { available: boolean; url: string; timestamp: string; status: string } };
}

/** Closest capture to a timestamp (or the most recent capture when omitted). */
export async function getClosestSnapshot(input: string, timestamp?: string, signal?: AbortSignal): Promise<Snapshot | null> {
  const url = requireUrl(input);
  const params: Record<string, string> = { url };
  if (timestamp) params.timestamp = timestamp;
  const data = await fetchJson<AvailabilityResponse>('/api/available', params, signal);
  const c = data.archived_snapshots?.closest;
  if (!c?.available) return null;
  const original = c.url.replace(/^https?:\/\/web\.archive\.org\/web\/\d+\//, '');
  return { timestamp: c.timestamp, original, status: c.status };
}

/** Picks the snapshot nearest a target date. */
export function nearestSnapshot(snapshots: Snapshot[], target: Date): Snapshot | null {
  let best: Snapshot | null = null;
  let bestDiff = Infinity;
  for (const s of snapshots) {
    const diff = Math.abs(tsToDate(s.timestamp).getTime() - target.getTime());
    if (diff < bestDiff) {
      best = s;
      bestDiff = diff;
    }
  }
  return best;
}

/** Nearest archived year to the requested one. */
export function nearestYear(summary: ArchiveSummary, year: number): number | null {
  if (!summary.years.length) return null;
  return summary.years.reduce((best, y) => (Math.abs(y.year - year) < Math.abs(best - year) ? y.year : best), summary.years[0].year);
}

/**
 * Playback URL. `bare` uses the `if_` modifier, which serves the archived
 * page without the Wayback toolbar — ideal inside our own iframe chrome.
 */
export function archiveUrl(timestamp: string, original: string, bare = false): string {
  return `https://web.archive.org/web/${timestamp}${bare ? 'if_' : ''}/${original}`;
}

export function calendarUrl(url: string): string {
  return `https://web.archive.org/web/*/${url}`;
}
