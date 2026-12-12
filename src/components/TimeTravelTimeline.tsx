import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { ArchiveSummary } from '../types';
import { MAX_YEAR, MIN_YEAR, YEARS, clampYear, compactNumber } from '../utils/time';

interface Props {
  summary: ArchiveSummary;
  year: number;
  onChange: (year: number) => void;
}

/** Rolling digits for the big year readout. */
export function RollingYear({ year, className = '' }: { year: number; className?: string }) {
  return (
    <span className={`inline-flex overflow-hidden tabular-nums ${className}`} aria-live="polite" aria-label={String(year)}>
      {String(year)
        .split('')
        .map((d, i) => (
          <span key={i} className="relative inline-block" aria-hidden="true">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={`${i}-${d}`}
                initial={{ y: '-100%', opacity: 0 }}
                animate={{ y: '0%', opacity: 1 }}
                exit={{ y: '100%', opacity: 0 }}
                transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                className="inline-block"
              >
                {d}
              </motion.span>
            </AnimatePresence>
          </span>
        ))}
    </span>
  );
}

export function TimeTravelTimeline({ summary, year, onChange }: Props) {
  const trackRef = useRef<HTMLDivElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [dragYear, setDragYear] = useState<number | null>(null);
  const [hoverYear, setHoverYear] = useState<number | null>(null);
  const shown = dragYear ?? year;

  const counts = useMemo(() => new Map(summary.years.map((y) => [y.year, y.captures])), [summary]);
  const max = useMemo(() => Math.max(1, ...summary.years.map((y) => y.captures)), [summary]);
  const archivedYears = useMemo(() => summary.years.map((y) => y.year), [summary]);

  const pct = (y: number) => ((y - MIN_YEAR) / (MAX_YEAR - MIN_YEAR)) * 100;
  const yearFromX = (clientX: number) => {
    const r = trackRef.current!.getBoundingClientRect();
    return clampYear(MIN_YEAR + ((clientX - r.left) / r.width) * (MAX_YEAR - MIN_YEAR));
  };

  // Keep the selected year visible on narrow screens.
  useEffect(() => {
    const sc = scrollerRef.current;
    const tr = trackRef.current;
    if (!sc || !tr || sc.scrollWidth <= sc.clientWidth) return;
    const x = (pct(year) / 100) * tr.offsetWidth + tr.offsetLeft;
    sc.scrollTo({ left: x - sc.clientWidth / 2, behavior: 'smooth' });
  }, [year]);

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragYear(yearFromX(e.clientX));
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const y = yearFromX(e.clientX);
    setHoverYear(y);
    if (dragYear !== null) setDragYear(y);
  };
  const onPointerUp = () => {
    if (dragYear !== null) {
      if (dragYear !== year) onChange(dragYear);
      setDragYear(null);
    }
  };

  const stepArchived = (dir: 1 | -1) => {
    const list = dir === 1 ? archivedYears.filter((y) => y > year) : archivedYears.filter((y) => y < year).reverse();
    if (list.length) onChange(list[0]);
  };

  const onKey = (e: KeyboardEvent) => {
    const map: Record<string, number> = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, PageDown: -5, PageUp: 5 };
    if (e.key in map) {
      e.preventDefault();
      onChange(clampYear(year + map[e.key]));
    } else if (e.key === 'Home') {
      e.preventDefault();
      onChange(archivedYears[0] ?? MIN_YEAR);
    } else if (e.key === 'End') {
      e.preventDefault();
      onChange(archivedYears.at(-1) ?? MAX_YEAR);
    }
  };

  const captures = counts.get(shown) ?? 0;
  const prevDisabled = !archivedYears.some((y) => y < year);
  const nextDisabled = !archivedYears.some((y) => y > year);

  return (
    <div className="relative">
      {/* Readout */}
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="label mb-1">Destination year</div>
          <div className="flex items-end gap-4">
            <span className="[filter:drop-shadow(0_0_18px_rgba(56,189,248,.6))_drop-shadow(0_0_40px_rgba(99,102,241,.4))]">
              <RollingYear year={shown} className="font-display text-6xl font-bold leading-none tracking-tighter sm:text-7xl" />
            </span>
            <div className="pb-2">
              <div className={`font-mono text-sm ${captures ? 'text-signal' : 'text-warn'}`}>
                {captures ? `${compactNumber(captures)} captures` : 'No captures'}
              </div>
              <div className="text-[11px] uppercase tracking-[0.14em] text-mute">{captures ? 'archived this year' : 'nearest year will be used'}</div>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button className="icon-btn" onClick={() => stepArchived(-1)} disabled={prevDisabled} aria-label="Previous archived year">
            <ChevronLeft size={16} />
          </button>
          <span className="label px-1">Jump</span>
          <button className="icon-btn" onClick={() => stepArchived(1)} disabled={nextDisabled} aria-label="Next archived year">
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      {/* Track */}
      <div ref={scrollerRef} className="no-scrollbar -mx-2 overflow-x-auto px-2 pb-1">
        <div className="relative min-w-[760px] px-3">
          <div
            ref={trackRef}
            role="slider"
            tabIndex={0}
            aria-label="Destination year"
            aria-valuemin={MIN_YEAR}
            aria-valuemax={MAX_YEAR}
            aria-valuenow={year}
            aria-valuetext={`${year}, ${counts.get(year) ?? 0} captures`}
            onKeyDown={onKey}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={() => setDragYear(null)}
            onPointerLeave={() => setHoverYear(null)}
            className="group relative h-36 cursor-ew-resize touch-none select-none rounded-xl focus-visible:outline-offset-8"
          >
            {/* baseline */}
            <div className="absolute inset-x-0 bottom-8 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />
            {/* selected range glow */}
            <motion.div
              className="absolute bottom-8 h-px bg-gradient-to-r from-violet to-volt shadow-[0_0_12px_#38bdf8]"
              style={{ left: 0 }}
              animate={{ width: `${pct(shown)}%` }}
              transition={{ type: 'spring', stiffness: 300, damping: 35 }}
            />

            {YEARS.map((y) => {
              const c = counts.get(y) ?? 0;
              const h = c ? 10 + (Math.log10(c + 1) / Math.log10(max + 1)) * 70 : 3;
              const active = y === shown;
              const near = Math.abs(y - shown) <= 1;
              return (
                <div key={y} className="absolute bottom-8 flex -translate-x-1/2 flex-col items-center" style={{ left: `${pct(y)}%` }}>
                  <motion.div
                    className={`w-[6px] rounded-full ${c ? '' : 'bg-white/10'}`}
                    style={{
                      background: c ? (active ? 'linear-gradient(to top,#4f46e5,#22d3ee,#f4f7ff)' : 'linear-gradient(to top,rgba(99,102,241,.3),rgba(56,189,248,.65))') : undefined,
                      boxShadow: active ? '0 0 18px #38bdf8, 0 0 40px #6366f1' : undefined,
                    }}
                    initial={{ height: 0 }}
                    animate={{ height: active ? h + 8 : h, opacity: active || hoverYear === y ? 1 : near ? 0.9 : 0.6 }}
                    transition={{ type: 'spring', stiffness: 260, damping: 26, delay: (y - MIN_YEAR) * 0.012 }}
                  />
                  {c > 0 && <span className={`absolute -bottom-[5px] h-[9px] w-[9px] rotate-45 border ${active ? 'border-white bg-violet' : 'border-violet/60 bg-void'}`} />}
                </div>
              );
            })}

            {/* year labels */}
            {YEARS.map((y) => (
              <span
                key={`l${y}`}
                className={`absolute bottom-0 -translate-x-1/2 font-mono text-[10px] tabular-nums transition-colors ${
                  y === shown ? 'text-white' : y % 5 === 0 || y === MIN_YEAR || y === MAX_YEAR ? 'text-mute' : 'text-transparent sm:text-white/15'
                }`}
                style={{ left: `${pct(y)}%` }}
              >
                {y === shown || y % 5 === 0 || y === MIN_YEAR || y === MAX_YEAR ? y : `'${String(y).slice(2)}`}
              </span>
            ))}

            {/* needle */}
            <motion.div
              className="pointer-events-none absolute bottom-6 top-0 w-px -translate-x-1/2"
              animate={{ left: `${pct(shown)}%` }}
              transition={{ type: 'spring', stiffness: 420, damping: 36 }}
            >
              <div className="h-full w-px bg-gradient-to-b from-transparent via-white to-white" />
              <div className="absolute -top-1 left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 border border-white bg-violet shadow-[0_0_20px_#38bdf8]" />
              <div className="absolute -bottom-1 left-1/2 h-5 w-5 -translate-x-1/2 rounded-full border-2 border-white bg-void shadow-[0_0_24px_rgba(56,189,248,.9)]">
                <div className="m-[3px] h-[10px] w-[10px] rounded-full bg-gradient-to-br from-violet-2 to-volt" />
              </div>
            </motion.div>

            {/* hover tooltip */}
            {hoverYear !== null && dragYear === null && hoverYear !== year && (
              <div
                className="pointer-events-none absolute -top-2 -translate-x-1/2 -translate-y-full rounded-md border border-line-2 bg-black/80 px-2 py-1 font-mono text-[10px] text-soft backdrop-blur"
                style={{ left: `${pct(hoverYear)}%` }}
              >
                {hoverYear} · {compactNumber(counts.get(hoverYear) ?? 0)}
              </div>
            )}
          </div>
        </div>
      </div>
      <p className="mt-3 text-[11px] text-mute">
        Drag the needle, click a year, or use ← → keys. Bars show real capture counts from the Wayback index (log scale).
      </p>
    </div>
  );
}
