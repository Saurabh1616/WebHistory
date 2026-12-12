import { useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { ExternalLink, MoveHorizontal } from 'lucide-react';
import { ArchiveFrame } from './ArchiveFrame';
import { archiveUrl } from '../services/waybackService';
import type { Snapshot } from '../types';
import { formatTs } from '../utils/time';

const VW = 1280;

export function SnapshotTag({ snapshot, label, requested, align = 'left' }: { snapshot: Snapshot; label?: string; requested?: number | 'latest'; align?: 'left' | 'right' }) {
  const y = Number(snapshot.timestamp.slice(0, 4));
  const off = typeof requested === 'number' && requested !== y;
  return (
    <div className={`pointer-events-none flex flex-col gap-1 ${align === 'right' ? 'items-end text-right' : ''}`}>
      <span className="rounded-full border border-white/15 bg-black/70 px-3 py-1 font-display text-lg font-bold backdrop-blur-md">
        {label ?? y}
      </span>
      <span className="rounded-full bg-black/70 px-2 py-0.5 font-mono text-[10px] text-soft backdrop-blur-md">
        {formatTs(snapshot.timestamp, 'short')}
        {off && <span className="text-warn"> · closest to {requested}</span>}
      </span>
    </div>
  );
}

/** Before/after wipe between two archived snapshots. */
export function SliderCompare({ before, after, beforeLabel, afterLabel, beforeRequested, afterRequested }: {
  before: Snapshot;
  after: Snapshot;
  beforeLabel?: string;
  afterLabel?: string;
  beforeRequested?: number | 'latest';
  afterRequested?: number | 'latest';
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState(50);
  const [dragging, setDragging] = useState(false);

  const setFromX = (x: number) => {
    const r = ref.current!.getBoundingClientRect();
    setPos(Math.max(0, Math.min(100, ((x - r.left) / r.width) * 100)));
  };
  const down = (e: PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    setFromX(e.clientX);
  };
  const key = (e: KeyboardEvent) => {
    if (e.key === 'ArrowLeft') setPos((p) => Math.max(0, p - 4));
    if (e.key === 'ArrowRight') setPos((p) => Math.min(100, p + 4));
  };

  return (
    <div ref={ref} className="relative h-full w-full overflow-hidden rounded-[18px] bg-ink">
      {/* after (bottom layer) */}
      <div className="absolute inset-0">
        <ArchiveFrame src={archiveUrl(after.timestamp, after.original, true)} externalHref={archiveUrl(after.timestamp, after.original)} title={`After: ${after.original} ${after.timestamp}`} virtualWidth={VW} interactive={false} />
      </div>
      {/* before (clipped top layer) */}
      <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
        <ArchiveFrame src={archiveUrl(before.timestamp, before.original, true)} externalHref={archiveUrl(before.timestamp, before.original)} title={`Before: ${before.original} ${before.timestamp}`} virtualWidth={VW} interactive={false} />
      </div>

      {/* drag surface */}
      <div
        className={`absolute inset-0 touch-none ${dragging ? 'cursor-grabbing' : 'cursor-ew-resize'}`}
        onPointerDown={down}
        onPointerMove={(e) => dragging && setFromX(e.clientX)}
        onPointerUp={() => setDragging(false)}
        onPointerCancel={() => setDragging(false)}
      />

      {/* divider */}
      <div className="pointer-events-none absolute inset-y-0" style={{ left: `${pos}%` }}>
        <div className="absolute inset-y-0 -left-px w-[2px] bg-gradient-to-b from-violet-2 via-white to-volt shadow-[0_0_20px_#38bdf8,0_0_40px_#6366f1]" />
        <div
          role="slider"
          tabIndex={0}
          aria-label="Comparison position"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(pos)}
          onKeyDown={key}
          className={`absolute top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white bg-void/80 shadow-[0_0_30px_rgba(56,189,248,.8)] backdrop-blur transition-transform ${dragging ? 'scale-110' : ''}`}
        >
          <MoveHorizontal size={18} />
        </div>
      </div>

      <div className="absolute left-4 top-4">
        <SnapshotTag snapshot={before} label={beforeLabel} requested={beforeRequested} />
      </div>
      <div className="absolute right-4 top-4">
        <SnapshotTag snapshot={after} label={afterLabel} requested={afterRequested} align="right" />
      </div>
    </div>
  );
}

/** A single labelled archived frame, used for side-by-side and grid modes. */
export function CompareCell({ snapshot, label, requested, children }: { snapshot: Snapshot; label?: string; requested?: number | 'latest'; children?: ReactNode }) {
  return (
    <motion.div layout className="group relative h-full w-full overflow-hidden rounded-[18px] border border-line-2 bg-ink">
      <ArchiveFrame src={archiveUrl(snapshot.timestamp, snapshot.original, true)} externalHref={archiveUrl(snapshot.timestamp, snapshot.original)} title={`${snapshot.original} — ${snapshot.timestamp}`} virtualWidth={VW} />
      <div className="absolute left-3 top-3">
        <SnapshotTag snapshot={snapshot} label={label} requested={requested} />
      </div>
      <a
        href={archiveUrl(snapshot.timestamp, snapshot.original)}
        target="_blank"
        rel="noreferrer"
        className="absolute right-3 top-3 icon-btn bg-black/70 opacity-0 backdrop-blur transition-opacity group-hover:opacity-100 focus:opacity-100"
        aria-label="Open archived site in new tab"
      >
        <ExternalLink size={14} />
      </a>
      {children}
    </motion.div>
  );
}
