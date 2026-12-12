import { motion } from 'framer-motion';
import { MAX_YEAR, MIN_YEAR } from '../utils/time';

const SPAN = MAX_YEAR - MIN_YEAR; // 30 years
const START = -150; // degrees: dial reads clockwise from lower-left…
const SWEEP = 300; // …to lower-right, like a gauge

const angleFor = (year: number) => START + ((year - MIN_YEAR) / SPAN) * SWEEP;
const polar = (r: number, deg: number) => {
  const a = ((deg - 90) * Math.PI) / 180;
  return { x: 200 + r * Math.cos(a), y: 200 + r * Math.sin(a) };
};

/**
 * The chronometer: an engraved, instrument-style dial marked 1996–2026.
 * Pass `year` and the burgundy hand swings to it; omit it and the hand
 * sweeps continuously (used while loading).
 */
export function Portal({ size = 520, year, label }: { size?: number | string; year?: number; intensity?: number; label?: string }) {
  const years = Array.from({ length: SPAN + 1 }, (_, i) => MIN_YEAR + i);
  const minor = Array.from({ length: SPAN * 4 + 1 }, (_, i) => START + (i / (SPAN * 4)) * SWEEP);

  return (
    <div className="pointer-events-none relative aspect-square select-none" style={{ width: size, maxWidth: '100%' }} aria-hidden="true">
      <svg viewBox="0 0 400 400" className="h-full w-full overflow-visible text-ink">
        {/* bezel */}
        <circle cx="200" cy="200" r="196" fill="#f7f2e9" stroke="currentColor" strokeWidth="1" />
        <circle cx="200" cy="200" r="188" fill="none" stroke="currentColor" strokeOpacity=".35" strokeWidth=".75" />

        {/* slowly rotating outer guilloché ring */}
        <g className="animate-spin-slow" style={{ transformOrigin: '200px 200px' }}>
          <circle cx="200" cy="200" r="178" fill="none" stroke="currentColor" strokeOpacity=".28" strokeWidth=".75" strokeDasharray="1 5" />
        </g>

        {/* minor ticks (quarter years) */}
        {minor.map((deg, i) => {
          const a = polar(166, deg);
          const b = polar(i % 4 === 0 ? 152 : 160, deg);
          return <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="currentColor" strokeOpacity={i % 4 === 0 ? 0.9 : 0.35} strokeWidth={i % 4 === 0 ? 1.1 : 0.6} />;
        })}

        {/* year numerals every 5 years */}
        {years
          .filter((y) => (y - MIN_YEAR) % 5 === 0)
          .map((y) => {
            const p = polar(134, angleFor(y));
            const active = year !== undefined && Math.abs(y - year) < 0.5;
            return (
              <text
                key={y}
                x={p.x}
                y={p.y}
                textAnchor="middle"
                dominantBaseline="middle"
                fontFamily="IBM Plex Mono, monospace"
                fontSize="11"
                fill={active ? '#790b13' : 'currentColor'}
                fillOpacity={active ? 1 : 0.75}
              >
                {y}
              </text>
            );
          })}

        {/* inner engraving */}
        <circle cx="200" cy="200" r="112" fill="none" stroke="currentColor" strokeOpacity=".2" strokeWidth=".75" />
        <circle cx="200" cy="200" r="70" fill="none" stroke="currentColor" strokeOpacity=".2" strokeWidth=".75" strokeDasharray="2 3" />
        <line x1="200" y1="96" x2="200" y2="304" stroke="currentColor" strokeOpacity=".12" strokeWidth=".75" />
        <line x1="96" y1="200" x2="304" y2="200" stroke="currentColor" strokeOpacity=".12" strokeWidth=".75" />

        {/* sub-dial caption */}
        <text x="200" y="352" textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="8.5" letterSpacing="2" fill="currentColor" fillOpacity=".55">
          {label ? label.toUpperCase() : 'WAYBACK · CHRONOMETER'}
        </text>
        {year !== undefined && (
          <text x="200" y="300" textAnchor="middle" fontFamily="Instrument Serif, serif" fontStyle="italic" fontSize="34" fill="#790b13">
            {year}
          </text>
        )}

        {/* hand */}
        <motion.g
          style={{ transformOrigin: '200px 200px' }}
          initial={{ rotate: START }}
          animate={year !== undefined ? { rotate: angleFor(year) } : { rotate: [START, START + SWEEP] }}
          transition={
            year !== undefined
              ? { type: 'spring', stiffness: 70, damping: 12, mass: 0.9 }
              : { duration: 2.2, ease: 'easeInOut', repeat: Infinity, repeatType: 'reverse' }
          }
        >
          <line x1="200" y1="228" x2="200" y2="58" stroke="#790b13" strokeWidth="2.25" strokeLinecap="round" />
          <polygon points="200,46 195,64 205,64" fill="#790b13" />
        </motion.g>
        <circle cx="200" cy="200" r="7" fill="currentColor" />
        <circle cx="200" cy="200" r="2.5" fill="#f7f2e9" />
      </svg>
    </div>
  );
}
