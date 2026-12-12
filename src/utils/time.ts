export const MIN_YEAR = 1996;
export const MAX_YEAR = 2026;
export const YEARS = Array.from({ length: MAX_YEAR - MIN_YEAR + 1 }, (_, i) => MIN_YEAR + i);
export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** Parses a 14-digit (or shorter) Wayback timestamp into a UTC Date. */
export function tsToDate(ts: string): Date {
  const p = (start: number, len: number, fallback: number) => {
    const s = ts.slice(start, start + len);
    return s.length === len ? Number(s) : fallback;
  };
  return new Date(Date.UTC(p(0, 4, 1970), p(4, 2, 1) - 1, p(6, 2, 1), p(8, 2, 0), p(10, 2, 0), p(12, 2, 0)));
}

export function dateToTs(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}${pad(d.getUTCHours())}${pad(
    d.getUTCMinutes(),
  )}${pad(d.getUTCSeconds())}`;
}

export function formatTs(ts: string, style: 'long' | 'short' | 'time' = 'long'): string {
  const d = tsToDate(ts);
  if (style === 'time') {
    return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', timeZone: 'UTC', hour12: false }) + ' UTC';
  }
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: style === 'long' ? 'long' : 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

export function yearOf(ts: string): number {
  return Number(ts.slice(0, 4));
}

export function clampYear(y: number): number {
  return Math.min(MAX_YEAR, Math.max(MIN_YEAR, Math.round(y)));
}

export function relativeTime(ms: number): string {
  const diff = Date.now() - ms;
  const m = Math.round(diff / 60000);
  if (m < 1) return 'just now';
  if (m < 60) return `${m}m ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.round(h / 24);
  return `${d}d ago`;
}

export function compactNumber(n: number): string {
  return new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(n);
}
