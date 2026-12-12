import { findCurated } from '../data/curated';
import { hostOf } from '../utils/url';

/** Monogram badge for a site: crisp glyph on a deep indigo tile, matching the app palette. */
export function SiteGlyph({ url, size = 44 }: { url: string; size?: number }) {
  const c = findCurated(url);
  const host = hostOf(url);
  const glyph = c?.glyph ?? host.replace(/^www\./, '').slice(0, 2).toUpperCase();
  return (
    <span
      aria-hidden="true"
      className="relative inline-flex shrink-0 items-center justify-center rounded-[30%] font-display font-bold text-ivory"
      style={{
        width: size,
        height: size,
        fontSize: size * (glyph.length > 2 ? 0.3 : glyph.length > 1 ? 0.36 : 0.46),
        background: 'radial-gradient(circle at 30% 20%, #4f46e5, #1e1b4b 58%, #0a0e1c 100%)',
        boxShadow: 'inset 0 0 0 1px rgba(200,220,255,.22), inset 0 1px 0 rgba(200,220,255,.25), 0 0 28px -8px rgba(56,189,248,.65)',
      }}
    >
      {glyph}
    </span>
  );
}
