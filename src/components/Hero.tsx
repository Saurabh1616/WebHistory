import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ChevronLeft, ChevronRight, Compass, Zap } from 'lucide-react';
import { Portal } from './Portal';
import { UrlInput } from './UrlInput';
import { useWarp } from '../context/WarpContext';
import { MAX_YEAR, MIN_YEAR, YEARS, clampYear } from '../utils/time';

const ease = [0.16, 1, 0.3, 1] as const;

function SplitLine({ text, delay = 0, className = '' }: { text: string; delay?: number; className?: string }) {
  return (
    <span className={`block overflow-hidden pb-[0.06em] ${className}`} aria-hidden="true">
      {text.split(' ').map((word, w, words) => {
        const offset = words.slice(0, w).join(' ').length + (w ? 1 : 0);
        return (
          <span key={w} className="inline-block whitespace-nowrap">
            {word.split('').map((ch, i) => (
              <motion.span
                key={i}
                className="inline-block"
                initial={{ y: '110%', rotate: 8, opacity: 0 }}
                animate={{ y: '0%', rotate: 0, opacity: 1 }}
                transition={{ duration: 0.9, delay: delay + (offset + i) * 0.035, ease }}
              >
                {ch}
              </motion.span>
            ))}
            {w < words.length - 1 && ' '}
          </span>
        );
      })}
    </span>
  );
}

export function Hero() {
  const navigate = useNavigate();
  const { pulse } = useWarp();
  const [year, setYear] = useState(2005);
  const { scrollY } = useScroll();
  const portalY = useTransform(scrollY, [0, 800], [0, 220]);
  const portalScale = useTransform(scrollY, [0, 800], [1, 1.35]);
  const portalOpacity = useTransform(scrollY, [0, 700], [1, 0]);
  const textY = useTransform(scrollY, [0, 800], [0, -80]);

  const launch = (url: string) => {
    pulse(1400);
    window.setTimeout(() => navigate(`/machine?url=${encodeURIComponent(url)}&year=${year}`), 650);
  };

  return (
    <section className="relative flex min-h-[100svh] flex-col overflow-hidden pt-28">
      <div className="relative mx-auto grid w-full max-w-[1400px] flex-1 items-center gap-6 px-4 sm:px-6 lg:grid-cols-[1.15fr_1fr]">
        <motion.div style={{ y: textY }} className="relative z-10">
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease }} className="chip mb-8 border-violet/40 bg-violet/10 text-violet-2">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-violet-2 opacity-70" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-violet-2" />
            </span>
            The Internet Archive Experience
          </motion.div>

          <h1 className="font-display text-[12.5vw] font-bold leading-[0.86] tracking-[-0.06em] sm:text-[12vw] lg:text-[7.4vw] 2xl:text-[124px]">
            <span className="sr-only">The internet. Through time.</span>
            <SplitLine text="THE INTERNET." />
            <SplitLine text="THROUGH TIME." delay={0.35} className="text-gradient [filter:drop-shadow(0_0_28px_rgba(163,18,30,.45))]" />
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.9, ease }}
            className="mt-7 max-w-lg text-base leading-relaxed text-soft sm:text-lg"
          >
            Every website has a past. Travel back and discover it.
          </motion.p>

          <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 1.05, ease }} className="mt-9 max-w-2xl">
            <UrlInput onSubmit={launch}>
              <button type="submit" className="btn btn-primary w-full whitespace-nowrap sm:w-auto">
                <Zap size={14} /> Initiate time travel
              </button>
            </UrlInput>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-1 rounded-full border border-line-2 bg-black/40 p-1 backdrop-blur" role="group" aria-label="Destination year">
                <span className="label px-3">Destination</span>
                <button type="button" className="icon-btn h-8 w-8" onClick={() => setYear((y) => clampYear(y - 1))} disabled={year <= MIN_YEAR} aria-label="Earlier year">
                  <ChevronLeft size={14} />
                </button>
                <select
                  value={year}
                  onChange={(e) => setYear(Number(e.target.value))}
                  aria-label="Destination year"
                  className="cursor-pointer appearance-none bg-transparent px-1 text-center font-display text-lg font-bold tabular-nums text-white outline-none [color-scheme:dark]"
                >
                  {YEARS.map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>
                <button type="button" className="icon-btn h-8 w-8" onClick={() => setYear((y) => clampYear(y + 1))} disabled={year >= MAX_YEAR} aria-label="Later year">
                  <ChevronRight size={14} />
                </button>
              </div>
              <Link to="/explore" className="btn btn-ghost">
                <Compass size={14} /> Explore the past
              </Link>
            </div>
          </motion.div>
        </motion.div>

        <motion.div
          style={{ y: portalY, scale: portalScale, opacity: portalOpacity }}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.6, ease }}
          className="pointer-events-none absolute right-[-30%] top-[8%] opacity-40 sm:right-[-10%] lg:relative lg:right-auto lg:top-auto lg:flex lg:justify-center lg:opacity-100"
        >
          <div className="hidden lg:block">
            <Portal size={560} label="temporal gateway · online" />
          </div>
          <div className="lg:hidden">
            <Portal size={380} />
          </div>
        </motion.div>
      </div>

      <YearRail />
    </section>
  );
}

/** Endless marquee of years with tick marks — the machine's odometer. */
function YearRail() {
  const items = [...YEARS, ...YEARS];
  return (
    <div className="relative mt-10 border-y border-line bg-black/30 py-4 backdrop-blur-sm" aria-hidden="true">
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-32 bg-gradient-to-r from-void to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-32 bg-gradient-to-l from-void to-transparent" />
      <div className="flex w-max animate-marquee">
        {items.map((y, i) => (
          <div key={i} className="flex items-center">
            <span className={`px-6 font-mono text-sm tabular-nums ${y % 5 === 0 ? 'text-white' : 'text-mute/60'}`}>{y}</span>
            <span className="flex gap-[5px]">
              {Array.from({ length: 6 }, (_, k) => (
                <span key={k} className={`w-px ${k === 0 ? 'h-4 bg-violet-2' : 'h-2 bg-white/15'}`} />
              ))}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
