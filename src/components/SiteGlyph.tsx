import { findCurated } from '../data/curated';
import { hostOf } from '../utils/url';

/** Catalogue-plate monogram: serif glyph in an inked square, like a library index tab. */
export function SiteGlyph({ url, size = 44 }: { url: string; size?: number }) {
  const c = findCurated(url);
  const host = hostOf(url);
  const glyph = c?.glyph ?? host.replace(/^www\./, '').slice(0, 2).toUpperCase();
  return (
    <span
      aria-hidden="true"
      className="relative inline-flex shrink-0 items-center justify-center rounded-[3px] border border-ink bg-paper-3 font-display text-ink"
      style={{
        width: size,
        height: size,
        fontSize: size * (glyph.length > 2 ? 0.34 : glyph.length > 1 ? 0.42 : 0.58),
        boxShadow: '2px 2px 0 0 #1a1613',
      }}
    >
      {glyph}
    </span>
  );
}
