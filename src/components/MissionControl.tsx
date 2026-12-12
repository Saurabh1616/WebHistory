import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { SiteGlyph } from './SiteGlyph';
import { CURATED_SITES } from '../data/curated';
import { useUserData } from '../context/UserDataContext';
import { relativeTime } from '../utils/time';

const reveal = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-80px' },
  transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] as const },
};

const STEPS = [
  { n: 'i.', t: 'Name a website', d: 'Type any public address. We look it up in the Wayback CDX index — the same catalogue the Archive uses.' },
  { n: 'ii.', t: 'Choose the year', d: 'Drag the timeline from 1996 to 2026. Each mark is a real count of captures, not decoration.' },
  { n: 'iii.', t: 'Step inside', d: 'The page opens exactly as it was archived, day by day, in a sandboxed viewer you can page through.' },
];

/** "How it works" spread + the reader's own recent journeys and a short index of destinations. */
export function MissionControl() {
  const { history } = useUserData();
  const recent = history.slice(0, 5);

  return (
    <section className="relative mx-auto max-w-[1400px] px-4 py-28 sm:px-6" aria-labelledby="how-title">
      <motion.div {...reveal} className="grid gap-6 border-t border-ink pt-6 lg:grid-cols-[1fr_2fr]">
        <div className="kicker">How the machine works</div>
        <h2 id="how-title" className="font-display text-5xl leading-[0.95] sm:text-7xl">
          Thirty years of the web, <em className="text-accent">filed by the day.</em>
        </h2>
      </motion.div>

      <ol className="mt-16 grid border-t border-line-2 md:grid-cols-3">
        {STEPS.map((s, i) => (
          <motion.li
            key={s.t}
            {...reveal}
            transition={{ ...reveal.transition, delay: i * 0.08 }}
            className="border-b border-line-2 py-8 md:border-b-0 md:border-r md:px-8 md:first:pl-0 md:last:border-r-0"
          >
            <div className="font-display text-6xl italic text-accent">{s.n}</div>
            <h3 className="mt-6 text-xl font-semibold tracking-tight">{s.t}</h3>
            <p className="mt-2 max-w-sm leading-relaxed text-soft">{s.d}</p>
          </motion.li>
        ))}
      </ol>

      <div className="mt-24 grid gap-12 lg:grid-cols-2">
        {/* Index of destinations */}
        <motion.div {...reveal}>
          <div className="flex items-baseline justify-between border-b border-ink pb-3">
            <h3 className="font-display text-3xl">Index of destinations</h3>
            <Link to="/explore" className="label hover:text-accent">
              All {CURATED_SITES.length} →
            </Link>
          </div>
          <ul>
            {CURATED_SITES.slice(0, 6).map((s, i) => {
              const y = Math.max(1996, s.founded + 1);
              return (
                <li key={s.url}>
                  <Link to={`/machine?url=${s.url}&year=${y}`} className="group grid grid-cols-[2rem_1fr_auto] items-center gap-4 border-b border-line-2 py-4 transition-colors hover:bg-paper-3">
                    <span className="font-mono text-[11px] text-mute">{String(i + 1).padStart(2, '0')}</span>
                    <span className="flex items-center gap-3">
                      <span className="text-lg font-medium">{s.name}</span>
                      <span className="hidden font-mono text-[12px] text-mute sm:inline">{s.url}</span>
                    </span>
                    <span className="flex items-center gap-3">
                      <span className="font-display text-2xl italic text-accent">{y}</span>
                      <ArrowUpRight size={16} className="text-mute transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink" />
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </motion.div>

        {/* Reader's log */}
        <motion.div {...reveal} transition={{ ...reveal.transition, delay: 0.1 }}>
          <div className="flex items-baseline justify-between border-b border-ink pb-3">
            <h3 className="font-display text-3xl">Your travel log</h3>
            <Link to="/favorites" className="label hover:text-accent">
              Vault →
            </Link>
          </div>
          {recent.length === 0 ? (
            <div className="border-b border-line-2 py-10">
              <p className="max-w-sm text-soft">No journeys yet. Everything you visit is logged here — only in this browser, never on a server.</p>
              <Link to="/machine?url=apple.com&year=1997" className="mt-5 inline-flex items-center gap-2 border-b border-ink pb-0.5 font-medium hover:border-accent hover:text-accent">
                Try Apple in 1997 <ArrowRight size={14} />
              </Link>
            </div>
          ) : (
            <ul>
              {recent.map((h) => (
                <li key={h.visitedAt}>
                  <Link
                    to={`/machine?url=${encodeURIComponent(h.url)}&year=${h.year}${h.timestamp ? `&ts=${h.timestamp}` : ''}`}
                    className="grid grid-cols-[auto_1fr_auto] items-center gap-4 border-b border-line-2 py-3.5 transition-colors hover:bg-paper-3"
                  >
                    <SiteGlyph url={h.url} size={30} />
                    <span className="truncate font-mono text-[13px]">{h.url}</span>
                    <span className="flex items-baseline gap-3">
                      <span className="font-display text-2xl italic text-accent">{h.year}</span>
                      <span className="w-14 text-right font-mono text-[10px] text-mute">{relativeTime(h.visitedAt)}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </motion.div>
      </div>
    </section>
  );
}
