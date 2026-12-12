import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, ExternalLink, Lock } from 'lucide-react';
import { SHOWCASE } from '../data/curated';
import { useClosestSnapshot } from '../hooks/useArchive';
import { ArchiveFrame } from './ArchiveFrame';
import { SiteGlyph } from './SiteGlyph';
import { Spinner } from './LoadingScreen';
import { ErrorState } from './ErrorState';
import { archiveUrl } from '../services/waybackService';
import { formatTs } from '../utils/time';

/** Live homepage demo: real snapshots of Google / YouTube / Apple / Facebook across the years. */
export function EvolutionShowcase() {
  const [siteIdx, setSiteIdx] = useState(0);
  const site = SHOWCASE[siteIdx];
  const [yearIdx, setYearIdx] = useState(0);
  const year = site.years[Math.min(yearIdx, site.years.length - 1)];
  const snap = useClosestSnapshot(site.url, `${year}0701`);

  return (
    <section className="relative mx-auto max-w-[1400px] px-4 py-28 sm:px-6" aria-labelledby="evo-title">
      <div className="mb-12 grid gap-6 lg:grid-cols-2 lg:items-end">
        <div>
          <div className="label mb-4 text-violet-2">Live from the archive</div>
          <h2 id="evo-title" className="font-display text-4xl font-bold leading-[0.95] tracking-tighter sm:text-6xl">
            Watch giants
            <br />
            <span className="text-gradient">grow up.</span>
          </h2>
        </div>
        <p className="max-w-md text-soft lg:justify-self-end">
          These aren’t screenshots. Each frame below is the real archived page, loaded live from the Wayback Machine at the closest capture to the year you choose.
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-[280px_1fr]">
        {/* site picker */}
        <div className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible" role="tablist" aria-label="Website">
          {SHOWCASE.map((s, i) => (
            <button
              key={s.url}
              role="tab"
              aria-selected={i === siteIdx}
              onClick={() => {
                setSiteIdx(i);
                setYearIdx(0);
              }}
              className={`group relative flex shrink-0 items-center gap-3 rounded-2xl border p-3 text-left transition-all lg:p-4 ${
                i === siteIdx ? 'border-violet/50 bg-violet/10' : 'border-line bg-white/[0.02] hover:border-line-2'
              }`}
            >
              {i === siteIdx && <motion.span layoutId="evo-site" className="absolute inset-0 -z-10 rounded-2xl shadow-[0_0_40px_-10px_#6366f1]" />}
              <SiteGlyph url={s.url} size={40} />
              <div>
                <div className="font-display text-lg font-bold">{s.name}</div>
                <div className="hidden font-mono text-[11px] text-mute lg:block">
                  {s.years[0]} → {s.years.at(-1)}
                </div>
              </div>
            </button>
          ))}
        </div>

        {/* browser */}
        <div className="overflow-hidden rounded-[22px] border border-line-2 bg-ink shadow-[0_50px_140px_-50px_rgba(99,102,241,.5)]">
          <div className="flex items-center gap-3 border-b border-line bg-white/[0.03] px-4 py-3">
            <div className="flex gap-1.5" aria-hidden="true">
              <span className="h-3 w-3 rounded-full bg-[#6366f1]" />
              <span className="h-3 w-3 rounded-full bg-[#38bdf8]" />
              <span className="h-3 w-3 rounded-full bg-[#f4f7ff]/75" />
            </div>
            <div className="flex min-w-0 flex-1 items-center gap-2 rounded-full bg-black/50 px-3 py-1.5 font-mono text-xs text-soft">
              <Lock size={11} className="text-signal" />
              <span className="truncate">{snap.data ? archiveUrl(snap.data.timestamp, snap.data.original).replace('https://', '') : `${site.url} · ${year}`}</span>
            </div>
            {snap.data && (
              <a href={archiveUrl(snap.data.timestamp, snap.data.original)} target="_blank" rel="noreferrer" className="icon-btn h-8 w-8" aria-label="Open archived site in new tab">
                <ExternalLink size={13} />
              </a>
            )}
          </div>

          <div className="relative aspect-[16/10] max-h-[70vh] w-full">
            <AnimatePresence mode="wait">
              <motion.div
                key={`${site.url}-${year}`}
                initial={{ opacity: 0, scale: 1.02, filter: 'blur(8px)' }}
                animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                exit={{ opacity: 0, scale: 0.98, filter: 'blur(8px)' }}
                transition={{ duration: 0.45 }}
                className="absolute inset-0"
              >
                {snap.loading ? (
                  <div className="flex h-full flex-col items-center justify-center gap-3 bg-ink">
                    <Spinner size={26} />
                    <div className="label">Locating {site.name} · {year}</div>
                  </div>
                ) : snap.error ? (
                  <div className="flex h-full items-center justify-center bg-ink px-4">
                    <ErrorState error={snap.error} url={site.url} compact />
                  </div>
                ) : snap.data ? (
                  <ArchiveFrame
                    src={archiveUrl(snap.data.timestamp, snap.data.original, true)}
                    externalHref={archiveUrl(snap.data.timestamp, snap.data.original)}
                    title={`${site.name} archived ${formatTs(snap.data.timestamp)}`}
                    virtualWidth={1280}
                    lazy
                  />
                ) : (
                  <div className="flex h-full items-center justify-center bg-ink text-sm text-mute">No capture found near {year}.</div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* year scrubber */}
          <div className="flex flex-wrap items-center gap-3 border-t border-line bg-black/50 px-4 py-3">
            <div className="flex flex-1 items-center gap-1" role="tablist" aria-label="Year">
              {site.years.map((y, i) => (
                <button
                  key={y}
                  role="tab"
                  aria-selected={y === year}
                  onClick={() => setYearIdx(i)}
                  className={`relative flex-1 rounded-full px-2 py-2 font-mono text-xs tabular-nums transition-colors ${y === year ? 'text-white' : 'text-mute hover:text-white'}`}
                >
                  {y === year && <motion.span layoutId="evo-year" className="absolute inset-0 -z-10 rounded-full bg-gradient-to-r from-violet to-volt shadow-[0_0_24px_-4px_#38bdf8]" />}
                  {y === site.years.at(-1) && y >= 2024 ? 'Now' : y}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-3">
              {snap.data && <span className="font-mono text-[11px] text-mute">captured {formatTs(snap.data.timestamp, 'short')}</span>}
              <Link to={`/machine?url=${site.url}&year=${year}`} className="btn btn-ghost px-4 py-2 text-[10px]">
                Time machine <ArrowUpRight size={12} />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
