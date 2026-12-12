import { motion } from 'framer-motion';

/**
 * The time portal: rotating octagonal rings, a warp tunnel of expanding rings
 * and a glowing singularity. Pure SVG + CSS transforms (GPU-friendly).
 */
export function Portal({ size = 520, intensity = 1, label }: { size?: number; intensity?: number; label?: string }) {
  const oct = (r: number, rot = 0) =>
    Array.from({ length: 8 }, (_, i) => {
      const a = (Math.PI / 4) * i + Math.PI / 8 + rot;
      return `${200 + r * Math.cos(a)},${200 + r * Math.sin(a)}`;
    }).join(' ');

  const ticks = Array.from({ length: 96 }, (_, i) => i);

  return (
    <div className="pointer-events-none relative select-none" style={{ width: size, height: size }} aria-hidden="true">
      {/* outer bloom */}
      <div
        className="absolute inset-[8%] rounded-full blur-3xl animate-pulse-glow"
        style={{ background: `radial-gradient(circle, rgba(163,18,30,${0.55 * intensity}) 0%, rgba(121,11,19,${0.35 * intensity}) 40%, transparent 70%)` }}
      />
      {/* warp tunnel */}
      <div className="absolute inset-0 flex items-center justify-center overflow-hidden rounded-full [mask-image:radial-gradient(circle,#000_45%,transparent_70%)]">
        {Array.from({ length: 7 }, (_, i) => (
          <div
            key={i}
            className="absolute aspect-square w-[70%] rounded-full border animate-warp"
            style={{
              animationDelay: `${(i * 2.8) / 7}s`,
              borderColor: i % 2 ? 'rgba(255,240,220,.35)' : 'rgba(255,207,176,.45)',
              boxShadow: '0 0 30px rgba(163,18,30,.25), inset 0 0 30px rgba(121,11,19,.2)',
            }}
          />
        ))}
      </div>

      <svg viewBox="0 0 400 400" className="absolute inset-0 h-full w-full overflow-visible">
        <defs>
          <radialGradient id="core" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fff0dc" />
            <stop offset="35%" stopColor="#ffe8cc" />
            <stop offset="70%" stopColor="#a3121e" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#790b13" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="ring-a" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#ffcfb0" />
            <stop offset="0.5" stopColor="#fff0dc" stopOpacity="0.2" />
            <stop offset="1" stopColor="#790b13" />
          </linearGradient>
          <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="4" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* dial ticks */}
        <g className="origin-center animate-spin-rev" style={{ transformBox: 'view-box', transformOrigin: '200px 200px' }}>
          {ticks.map((i) => {
            const a = (i / ticks.length) * Math.PI * 2;
            const long = i % 8 === 0;
            const r1 = 186;
            const r2 = long ? 172 : 180;
            return (
              <line
                key={i}
                x1={200 + r1 * Math.cos(a)}
                y1={200 + r1 * Math.sin(a)}
                x2={200 + r2 * Math.cos(a)}
                y2={200 + r2 * Math.sin(a)}
                stroke={long ? 'rgba(255,207,176,.8)' : 'rgba(255,240,220,.18)'}
                strokeWidth={long ? 2 : 1}
              />
            );
          })}
        </g>

        <g className="animate-spin-slow" style={{ transformOrigin: '200px 200px' }} filter="url(#glow)">
          <polygon points={oct(150)} fill="none" stroke="url(#ring-a)" strokeWidth="2.5" />
          <circle cx={200 + 150} cy={200} r="4" fill="#fff0dc" />
        </g>
        <g className="animate-spin-rev" style={{ transformOrigin: '200px 200px' }}>
          <polygon points={oct(122, Math.PI / 8)} fill="none" stroke="rgba(255,240,220,.22)" strokeWidth="1.5" strokeDasharray="6 10" />
        </g>
        <g className="animate-spin-slow" style={{ transformOrigin: '200px 200px', animationDuration: '14s' }}>
          <circle cx="200" cy="200" r="98" fill="none" stroke="rgba(163,18,30,.55)" strokeWidth="1" strokeDasharray="2 6" />
          <path d="M 200 102 A 98 98 0 0 1 298 200" fill="none" stroke="#ffcfb0" strokeWidth="3" strokeLinecap="round" filter="url(#glow)" />
        </g>

        <circle cx="200" cy="200" r="74" fill="url(#core)" opacity={0.35 * intensity + 0.2} />
        <circle cx="200" cy="200" r="46" fill="none" stroke="#fff0dc" strokeWidth="9" filter="url(#glow)" />
        <motion.circle
          cx="200"
          cy="200"
          r="26"
          fill="#fff0dc"
          filter="url(#glow)"
          animate={{ r: [24, 28, 24] }}
          transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
        />
      </svg>

      {label && (
        <div className="absolute inset-x-0 bottom-[6%] text-center font-mono text-[11px] uppercase tracking-[0.3em] text-violet-2/80">{label}</div>
      )}
    </div>
  );
}
