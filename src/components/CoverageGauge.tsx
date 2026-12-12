import { motion } from 'framer-motion';

/** Semicircular gauge (value / max), dashboard style. */
export function CoverageGauge({ value, max, label, sub }: { value: number; max: number; label: string; sub: string }) {
  const r = 80;
  const c = Math.PI * r;
  const ratio = Math.max(0, Math.min(1, value / max));
  return (
    <div className="relative mx-auto w-full max-w-[260px]">
      <svg viewBox="0 0 200 112" className="w-full overflow-visible" role="img" aria-label={`${label}: ${value} of ${max}`}>
        <defs>
          <linearGradient id="gauge" x1="0" x2="1">
            <stop offset="0" stopColor="#6366f1" />
            <stop offset="1" stopColor="#22d3ee" />
          </linearGradient>
          <pattern id="hatch" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="5" stroke="rgba(200,220,255,.12)" strokeWidth="2" />
          </pattern>
        </defs>
        <path d="M 20 100 A 80 80 0 0 1 180 100" fill="none" stroke="url(#hatch)" strokeWidth="26" />
        <motion.path
          d="M 20 100 A 80 80 0 0 1 180 100"
          fill="none"
          stroke="url(#gauge)"
          strokeWidth="26"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: c * (1 - ratio) }}
          transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
          style={{ filter: 'drop-shadow(0 0 10px rgba(56,189,248,.55))' }}
        />
      </svg>
      <div className="absolute inset-x-0 bottom-0 text-center">
        <div className="font-display text-2xl font-bold tabular-nums">{label}</div>
        <div className="text-[11px] text-mute">{sub}</div>
      </div>
    </div>
  );
}
