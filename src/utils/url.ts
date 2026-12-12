/**
 * Normalises user input like "Google.com/", "https://www.apple.com" or
 * "  yahoo.com/news " into a clean "host/path" string the archive understands.
 * Returns null when the input is not a plausible public web address.
 */
export function normalizeUrl(input: string): string | null {
  let raw = input.trim();
  if (!raw) return null;
  if (/\s/.test(raw)) return null;
  if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(raw)) raw = `http://${raw}`;

  let parsed: URL;
  try {
    parsed = new URL(raw);
  } catch {
    return null;
  }
  if (!['http:', 'https:'].includes(parsed.protocol)) return null;

  const host = parsed.hostname.toLowerCase().replace(/^www\./, '');
  // Require a dot + a TLD of 2+ letters (or an IPv4 address).
  const isIp = /^\d{1,3}(\.\d{1,3}){3}$/.test(host);
  if (!isIp && !/^([a-z0-9-]+\.)+[a-z]{2,}$/i.test(host)) return null;

  const path = parsed.pathname === '/' ? '' : parsed.pathname.replace(/\/$/, '');
  return `${host}${path}${parsed.search}`;
}

export function isValidUrl(input: string): boolean {
  return normalizeUrl(input) !== null;
}

/** Hostname only, for display / grouping. */
export function hostOf(url: string): string {
  return url.split(/[/?#]/)[0];
}
