import { useEffect, useRef, useState, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Check, ChevronLeft, ChevronRight, Copy, ExternalLink, Lock, Maximize2, Minimize2, RotateCw } from 'lucide-react';
import { ArchiveFrame } from './ArchiveFrame';
import { Spinner } from './LoadingScreen';
import { archiveUrl } from '../services/waybackService';
import type { Snapshot } from '../types';
import { formatTs } from '../utils/time';
import { useCopy } from '../hooks/useCopy';

interface Props {
  snapshot: Snapshot;
  onSelect: (snapshot: Snapshot) => void;
  onPrev: () => void;
  onNext: () => void;
  canPrev: boolean;
  canNext: boolean;
  stepping?: boolean;
  stepError?: string | null;
  position?: { index: number; total: number };
  toolbarExtra?: ReactNode;
  className?: string;
}

/**
 * Browser-like chrome around an archived page.
 * Back/Forward walk through the snapshots you have viewed in this session
 * (the archived page itself is cross-origin, so its own history is not accessible).
 */
export function SnapshotViewer({ snapshot, onSelect, onPrev, onNext, canPrev, canNext, stepping, stepError, position, toolbarExtra, className = '' }: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [isFs, setIsFs] = useState(false);
  const [trail, setTrail] = useState<{ stack: Snapshot[]; i: number }>({ stack: [snapshot], i: 0 });
  const { copied, copy } = useCopy();

  // Record navigation into the visit trail (unless it came from back/forward).
  useEffect(() => {
    setTrail((t) => {
      if (t.stack[t.i]?.timestamp === snapshot.timestamp) return t;
      const stack = [...t.stack.slice(0, t.i + 1), snapshot].slice(-50);
      return { stack, i: stack.length - 1 };
    });
  }, [snapshot]);

  useEffect(() => {
    const onFs = () => setIsFs(document.fullscreenElement === rootRef.current);
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);

  const go = (delta: -1 | 1) => {
    const i = trail.i + delta;
    const target = trail.stack[i];
    if (!target) return;
    setTrail((t) => ({ ...t, i }));
    onSelect(target);
  };

  const toggleFs = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await rootRef.current?.requestFullscreen();
    } catch {
      /* fullscreen not permitted */
    }
  };

  const playback = archiveUrl(snapshot.timestamp, snapshot.original);
  const bare = archiveUrl(snapshot.timestamp, snapshot.original, true);

  return (
    <div ref={rootRef} className={`flex flex-col overflow-hidden rounded-[22px] border border-line-2 bg-ink shadow-[0_40px_120px_-40px_rgba(99,102,241,.45)] ${isFs ? '!rounded-none' : ''} ${className}`}>
      {/* chrome */}
      <div className="flex flex-wrap items-center gap-2 border-b border-line bg-gradient-to-b from-white/[0.05] to-transparent px-3 py-2.5">
        <div className="mr-1 hidden gap-1.5 sm:flex" aria-hidden="true">
          <span className="h-3 w-3 rounded-full bg-[#6366f1]" />
          <span className="h-3 w-3 rounded-full bg-[#38bdf8]" />
          <span className="h-3 w-3 rounded-full bg-[#f4f7ff]/75" />
        </div>
        <button className="icon-btn h-8 w-8" onClick={() => go(-1)} disabled={trail.i === 0} aria-label="Back to previously viewed snapshot" title="Back">
          <ArrowLeft size={14} />
        </button>
        <button className="icon-btn h-8 w-8" onClick={() => go(1)} disabled={trail.i >= trail.stack.length - 1} aria-label="Forward" title="Forward">
          <ArrowRight size={14} />
        </button>
        <button className="icon-btn h-8 w-8" onClick={() => setReloadKey((k) => k + 1)} aria-label="Reload snapshot" title="Reload">
          <RotateCw size={14} />
        </button>

        <div className="flex min-w-0 flex-1 items-center gap-2 rounded-full border border-line bg-black/50 px-3 py-1.5">
          <Lock size={12} className="shrink-0 text-signal" aria-hidden="true" />
          <span className="shrink-0 rounded-full bg-violet/25 px-2 py-0.5 font-mono text-[10px] font-bold text-violet-2">{snapshot.timestamp.slice(0, 4)}</span>
          <span className="truncate font-mono text-xs text-soft" title={playback}>
            <span className="text-mute">web.archive.org/web/{snapshot.timestamp}/</span>
            {snapshot.original.replace(/^https?:\/\//, '')}
          </span>
        </div>

        <button className="icon-btn h-8 w-8" onClick={() => copy(playback, 'url')} aria-label="Copy snapshot URL" title="Copy snapshot URL">
          {copied === 'url' ? <Check size={14} className="text-signal" /> : <Copy size={14} />}
        </button>
        {toolbarExtra}
        <button className="icon-btn h-8 w-8" onClick={toggleFs} aria-label={isFs ? 'Exit fullscreen' : 'Fullscreen'} title="Fullscreen">
          {isFs ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
        </button>
      </div>

      {/* snapshot navigation strip */}
      <div className="flex items-center justify-between gap-2 border-b border-line bg-black/40 px-3 py-2">
        <button className="btn rounded-full px-3 py-1.5 text-[10px] text-soft hover:bg-white/5 hover:text-white disabled:opacity-30" onClick={onPrev} disabled={!canPrev || stepping}>
          <ChevronLeft size={14} /> <span className="hidden sm:inline">Prev snapshot</span>
        </button>
        <div className="flex min-w-0 items-center gap-2 text-center font-mono text-[11px] text-soft">
          {stepping ? <Spinner size={12} /> : <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-signal shadow-[0_0_8px_#34d399]" />}
          <motion.span key={snapshot.timestamp} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} className="truncate">
            {formatTs(snapshot.timestamp)} · {formatTs(snapshot.timestamp, 'time')}
            {position && position.index > -1 && <span className="hidden text-mute sm:inline"> · {position.index + 1}/{position.total} this year</span>}
          </motion.span>
          {stepError && <span className="hidden text-warn md:inline">· {stepError}</span>}
        </div>
        <button className="btn rounded-full px-3 py-1.5 text-[10px] text-soft hover:bg-white/5 hover:text-white disabled:opacity-30" onClick={onNext} disabled={!canNext || stepping}>
          <span className="hidden sm:inline">Next snapshot</span> <ChevronRight size={14} />
        </button>
      </div>

      {/* page */}
      <div className="relative min-h-0 flex-1">
        <ArchiveFrame key={`${bare}-${reloadKey}`} src={bare} externalHref={playback} title={`${snapshot.original} archived on ${formatTs(snapshot.timestamp)}`} />
      </div>

      {/* footer */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line bg-black/50 px-3 py-2 text-[11px] text-mute">
        <span>Archived pages may load partially — images, scripts or styles weren’t always captured.</span>
        <a href={playback} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 font-mono uppercase tracking-[0.14em] text-violet-2 hover:text-white">
          Open archived site in new tab <ExternalLink size={12} />
        </a>
      </div>
    </div>
  );
}
