import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Minus, Plus } from 'lucide-react';
import { Portal } from './Portal';
import { UrlInput } from './UrlInput';
import { useWarp } from '../context/WarpContext';
import { MAX_YEAR, MIN_YEAR, YEARS, clampYear } from '../utils/time';

const ease = [0.22, 1, 0.36, 1] as const;

function Line({ children, delay = 0, className = '' }: { children: React.ReactNode; delay?: number; className?: string }) {
  return (
    <span className="block overflow-hidden pb-[0.08em]">
      <motion.span className={`block ${className}`} initial={{ y: '105%' }} animate={{ y: '0%' }} transition={{ duration: 1.1, delay, ease }}>
        {children}
      </motion.span>
    </span>
  );
}

export function Hero() {
  const navigate = useNavigate();
  const { pulse } = useWarp();
  const [year, setYear] = useState(2005);

  const launch = (url: string) => {
    pulse(1200);
    window.setTimeout(() => navigate(`/machine?url=${encodeURIComponent(url)}&year=${year}`), 350);
  };

  return (
    <section className="relative flex min-h-[100svh] flex-col pt-16">
      {/* masthead strip */}
      <div className="mx-auto mt-6 flex w-full max-w-[1400px] items-center justify-between gap-4 border-y border-ink px-4 py-2 font-mono text-[11px] uppercase tracking-[0.12em] sm:px-6">
        <span>The Internet Archive Experience</span>
        <span className="hidden text-mute sm:inline">Vol. 1996 — 2026 · live from web.archive.org</span>
        <span className="text-accent">No. {year}</span>
      </div>

      <div className="relative mx-auto grid w-full max-w-[1400px] flex-1 items-center gap-10 px-4 py-10 sm:px-6 lg:grid-cols-[1.25fr_1fr] lg:py-0">
        <div className="relative z-10">
          <h1 className="font-display text-[17vw] leading-[0.84] sm:text-[14vw] lg:text-[8.6vw] 2xl:text-[132px]">
            <span className="sr-only">The internet. Through time.</span>
            <span aria-hidden="true">
              <Line>The Internet.</Line>
              <Line delay={0.12} className="italic text-accent">
                Through time.
              </Line>
            </span>
          </h1>

          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8, delay: 0.5 }} className="mt-8 grid max-w-2xl gap-8">
            <p className="max-w-md text-[17px] leading-relaxed text-soft">
              Every website has a past. Travel back and discover it — real pages, as the Wayback Machine captured them.
            </p>

            <UrlInput onSubmit={launch}>
              <button type="submit" className="btn btn-primary w-full whitespace-nowrap sm:w-auto">
                Initiate time travel <ArrowRight size={16} />
              </button>
            </UrlInput>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
              <div className="flex items-center gap-3" role="group" aria-label="Destination year">
                <span className="label">Set destination</span>
                <button type="button" className="icon-btn h-8 w-8" onClick={() => setYear((y) => clampYear(y - 1))} disabled={year <= MIN_YEAR} aria-label="Earlier year">
                  <Minus size={14} />
                </button>
                <select
                  value={year}
                  onChange={(e) => setYear(Number(e.target.value))}
                  aria-label="Destination year"
                  className="cursor-pointer appearance-none border-b border-ink bg-transparent px-1 text-center font-display text-3xl italic tabular-nums text-accent outline-none"
                >
                  {YEARS.map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>
                <button type="button" className="icon-btn h-8 w-8" onClick={() => setYear((y) => clampYear(y + 1))} disabled={year >= MAX_YEAR} aria-label="Later year">
                  <Plus size={14} />
                </button>
              </div>
              <Link to="/explore" className="group inline-flex items-center gap-2 border-b border-ink pb-0.5 text-[14px] font-medium hover:border-accent hover:text-accent">
                Explore the past <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, rotate: -8 }}
          animate={{ opacity: 1, rotate: 0 }}
          transition={{ duration: 1.4, ease }}
          className="flex justify-center"
        >
          <div className="w-full max-w-[320px] lg:max-w-[500px]">
            <Portal size="100%" year={year} />
          </div>
        </motion.div>
      </div>

      <YearRail />
    </section>
  );
}

/** A slow ticker of years, set like a stock ticker on newsprint. */
function YearRail() {
  const items = [...YEARS, ...YEARS];
  return (
    <div className="relative mt-6 overflow-hidden border-y border-ink bg-ink py-3 text-paper" aria-hidden="true">
      <div className="flex w-max animate-marquee">
        {items.map((y, i) => (
          <span key={i} className="flex items-center gap-6 px-3 font-mono text-[12px] tabular-nums">
            <span className={y % 5 === 0 ? 'text-paper' : 'text-paper/45'}>{y}</span>
            <span className={y % 5 === 0 ? 'text-[#d9a0a4]' : 'text-paper/25'}>✦</span>
          </span>
        ))}
      </div>
    </div>
  );
}
