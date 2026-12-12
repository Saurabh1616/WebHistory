import { motion } from 'framer-motion';

/** Half-dial instrument gauge (value / max), engraved style. */
export function CoverageGauge({ value, max, label, sub }: { value: number; max: number; label: string; sub: string }) {
  const r = 80;
  const c = Math.PI * r;
  const ratio = Math.max(0, Math.min(1, value / max));
  const ticks = Array.from({ length: 31 }, (_, i) => i);
  return (
    <div className="relative mx-auto w-full max-w-[260px]">
      <svg viewBox="0 0 200 112" className="w-full overflow-visible text-ink" role="img" aria-label={`${label}: ${value} of ${max}`}>
        {ticks.map((i) => {
          const a = Math.PI - (i / 30) * Math.PI;
          const r1 = 96;
          const r2 = i % 5 === 0 ? 88 : 92;
          return (
            <line
              key={i}
              x1={100 + r1 * Math.cos(a)}
              y1={100 - r1 * Math.sin(a)}
              x2={100 + r2 * Math.cos(a)}
              y2={100 - r2 * Math.sin(a)}
              stroke="currentColor"
              strokeOpacity={i % 5 === 0 ? 0.8 : 0.3}
              strokeWidth={i % 5 === 0 ? 1.2 : 0.7}
            />
          );
        })}
        <path d="M 20 100 A 80 80 0 0 1 180 100" fill="none" stroke="currentColor" strokeOpacity=".1" strokeWidth="14" />
        <motion.path
          d="M 20 100 A 80 80 0 0 1 180 100"
          fill="none"
          stroke="#790b13"
          strokeWidth="14"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: c * (1 - ratio) }}
          transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>
      <div className="absolute inset-x-0 bottom-0 text-center">
        <div className="font-display text-3xl italic tabular-nums">{label}</div>
        <div className="font-mono text-[10.5px] text-mute">{sub}</div>
      </div>
    </div>
  );
}
