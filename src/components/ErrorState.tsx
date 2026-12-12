import { motion } from 'framer-motion';
import { CloudOff, ExternalLink, RotateCcw, SearchX, TimerOff, TriangleAlert } from 'lucide-react';
import type { ArchiveError } from '../types';
import { calendarUrl } from '../services/waybackService';

const COPY: Record<ArchiveError['kind'], { title: string; icon: typeof CloudOff; code: string }> = {
  'not-archived': { title: 'No timeline found', icon: SearchX, code: 'ERR_NO_CAPTURES' },
  'invalid-url': { title: 'Invalid coordinates', icon: TriangleAlert, code: 'ERR_BAD_URL' },
  network: { title: 'Signal lost', icon: CloudOff, code: 'ERR_NETWORK' },
  timeout: { title: 'The archive is not answering', icon: TimerOff, code: 'ERR_TIMEOUT' },
  api: { title: 'Archive malfunction', icon: TriangleAlert, code: 'ERR_ARCHIVE_API' },
};

export function ErrorState({ error, url, onRetry, compact = false }: { error: ArchiveError; url?: string; onRetry?: () => void; compact?: boolean }) {
  const c = COPY[error.kind];
  const Icon = c.icon;
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      className={`relative mx-auto flex max-w-xl flex-col items-center text-center ${compact ? 'py-8' : 'py-16'}`}
      role="alert"
    >
      <div className="relative mb-6">
        <div className="absolute inset-0 rounded-full bg-danger/25 blur-2xl" />
        <div className="relative flex h-20 w-20 items-center justify-center rounded-[22px] border border-danger/40 bg-danger/10 text-danger">
          <Icon size={32} strokeWidth={1.5} />
        </div>
      </div>
      <div className="label mb-2 text-danger/80">{c.code}</div>
      <h2 className="font-display text-3xl font-bold tracking-tight">{c.title}</h2>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-soft">{error.message}</p>
      {error.kind === 'not-archived' && (
        <p className="mt-2 max-w-md text-xs text-mute">
          Not every site has been captured. Try the bare domain (e.g. <span className="text-soft">example.com</span>), a different spelling, or a
          better-known address.
        </p>
      )}
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        {onRetry && error.kind !== 'not-archived' && error.kind !== 'invalid-url' && (
          <button className="btn btn-primary" onClick={onRetry}>
            <RotateCcw size={14} /> Retry jump
          </button>
        )}
        {url && error.kind !== 'invalid-url' && (
          <a className="btn btn-ghost" href={calendarUrl(url)} target="_blank" rel="noreferrer">
            Check on archive.org <ExternalLink size={14} />
          </a>
        )}
      </div>
    </motion.div>
  );
}
