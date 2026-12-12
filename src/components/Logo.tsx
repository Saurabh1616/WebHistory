/** Octagonal chrono-core mark. */
export function LogoMark({ size = 36, spinning = false }: { size?: number; spinning?: boolean }) {
  const oct = (r: number) =>
    Array.from({ length: 8 }, (_, i) => {
      const a = (Math.PI / 4) * i + Math.PI / 8;
      return `${50 + r * Math.cos(a)},${50 + r * Math.sin(a)}`;
    }).join(' ');
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true" className="shrink-0 overflow-visible">
      <defs>
        <linearGradient id="lg-ring" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#22d3ee" />
          <stop offset="1" stopColor="#6366f1" />
        </linearGradient>
      </defs>
      <g className={spinning ? 'origin-center animate-spin-slow' : ''} style={{ transformBox: 'fill-box' }}>
        <polygon points={oct(46)} fill="none" stroke="url(#lg-ring)" strokeWidth="3" />
      </g>
      <polygon points={oct(36)} fill="none" stroke="rgba(200,220,255,.25)" strokeWidth="2" />
      <circle cx="50" cy="50" r="22" fill="none" stroke="#f4f7ff" strokeWidth="5" />
      <circle cx="50" cy="50" r="12" fill="#f4f7ff" />
    </svg>
  );
}
