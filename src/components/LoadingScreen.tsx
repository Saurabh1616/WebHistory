import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Portal } from './Portal';
import { useWarp } from '../context/WarpContext';

const LINES = [
  'Locking temporal coordinates',
  'Querying Wayback CDX index',
  'Counting archived captures',
  'Calibrating chrono-drive',
  'Stabilising the wormhole',
];

/** Shown while the archive index for a URL is being fetched. Spins a year counter and kicks the starfield into warp. */
export function LoadingScreen({ url, targetYear }: { url: string; targetYear?: number }) {
  const { hold } = useWarp();
  const [year, setYear] = useState(2026);
  const [line, setLine] = useState(0);

  useEffect(() => hold(), [hold]);

  useEffect(() => {
    const floor = targetYear ?? 1996;
    const t = setInterval(() => setYear((y) => (y <= floor ? 2026 : y - 1)), 70);
    const l = setInterval(() => setLine((i) => (i + 1) % LINES.length), 1100);
    return () => {
      clearInterval(t);
      clearInterval(l);
    };
  }, [targetYear]);

  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center gap-6 py-10" role="status" aria-live="polite">
      <div className="relative">
        <Portal size={300} intensity={1.3} />
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="mt-[230px] font-display text-5xl font-bold tabular-nums text-glow">{year}</span>
        </div>
      </div>
      <div className="text-center">
        <div className="label mb-2 text-violet-2">Time travel in progress</div>
        <div className="max-w-[80vw] truncate font-mono text-lg text-white">{url}</div>
        <motion.div key={line} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="mt-3 font-mono text-xs text-mute">
          › {LINES[line]}…
        </motion.div>
      </div>
      <div className="h-1 w-64 overflow-hidden rounded-full bg-white/5">
        <div className="h-full w-1/3 animate-[shimmer_1.4s_linear_infinite] rounded-full bg-gradient-to-r from-violet via-cyan to-volt bg-[length:200%_100%]" />
      </div>
    </div>
  );
}

/** Compact inline loader. */
export function Spinner({ size = 18, className = '' }: { size?: number; className?: string }) {
  return (
    <span
      className={`inline-block animate-spin rounded-full border-2 border-white/10 border-t-violet-2 ${className}`}
      style={{ width: size, height: size }}
      role="status"
      aria-label="Loading"
    />
  );
}
