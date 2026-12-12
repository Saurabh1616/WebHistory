import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Star } from 'lucide-react';
import { SnapshotViewer } from '../components/SnapshotViewer';
import { LoadingScreen } from '../components/LoadingScreen';
import { ErrorState } from '../components/ErrorState';
import { Panel } from '../components/ui/Panel';
import { useTimeMachine } from '../hooks/useTimeMachine';
import { useSnapshotStepper } from '../hooks/useSnapshotStepper';
import { useUserData } from '../context/UserDataContext';
import { normalizeUrl } from '../utils/url';
import { clampYear, formatTs, yearOf } from '../utils/time';
import { ArchiveError, type Snapshot } from '../types';

/** Dedicated, near-fullscreen archived-site viewer: /view?url=…&ts=… */
export default function Viewer() {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const url = normalizeUrl(params.get('url') ?? '');
  const ts = params.get('ts');
  const year = clampYear(ts ? yearOf(ts) : Number(params.get('year')) || 2005);
  const [retry, setRetry] = useState(0);
  const tm = useTimeMachine(url, year, ts, null, retry);
  const { isFavoriteSnapshot, toggleFavoriteSnapshot, recordVisit } = useUserData();

  const last = useRef<Snapshot | null>(null);
  if (tm.current) last.current = tm.current;
  const shown = tm.current ?? last.current;

  const go = useCallback((s: Snapshot) => setParams({ url: url ?? '', ts: s.timestamp }, { replace: true }), [setParams, url]);
  const stepper = useSnapshotStepper(url, tm.summary.data, tm.snapshots.data, tm.current, go);

  useEffect(() => {
    if (url && tm.current) recordVisit({ url, year: yearOf(tm.current.timestamp), timestamp: tm.current.timestamp });
  }, [url, tm.current, recordVisit]);

  if (!url) {
    return (
      <div className="mx-auto max-w-3xl px-4 pt-32">
        <Panel className="px-6">
          <ErrorState error={new ArchiveError('invalid-url', 'This viewer link is missing a valid website address.')} />
          <div className="pb-10 text-center">
            <Link to="/machine" className="btn btn-primary">
              Open the Time Machine
            </Link>
          </div>
        </Panel>
      </div>
    );
  }

  const fav = shown ? isFavoriteSnapshot(url, shown.timestamp) : false;

  return (
    <div className="mx-auto flex h-[100dvh] max-w-[1800px] flex-col px-3 pb-3 pt-24 sm:px-5">
      <div className="mb-3 flex flex-wrap items-center gap-3">
        <button className="btn btn-ghost px-4 py-2 text-[10px]" onClick={() => navigate(`/machine?url=${encodeURIComponent(url)}&year=${shown ? yearOf(shown.timestamp) : year}${shown ? `&ts=${shown.timestamp}` : ''}`)}>
          <ArrowLeft size={13} /> Time machine
        </button>
        <div className="min-w-0">
          <div className="label">Archived viewer</div>
          <div className="truncate font-display text-lg font-bold">
            {url} <span className="text-mute">·</span> <span className="text-gradient">{shown ? yearOf(shown.timestamp) : year}</span>
            {shown && <span className="ml-2 font-mono text-xs font-normal text-mute">{formatTs(shown.timestamp)}</span>}
          </div>
        </div>
      </div>

      <div className="min-h-0 flex-1">
        {tm.summary.loading && !shown ? (
          <LoadingScreen url={url} targetYear={year} />
        ) : tm.summary.error || tm.snapshots.error ? (
          <Panel className="px-6">
            <ErrorState error={(tm.summary.error ?? tm.snapshots.error)!} url={url} onRetry={() => setRetry((r) => r + 1)} />
          </Panel>
        ) : shown ? (
          <SnapshotViewer
            className="h-full"
            snapshot={shown}
            onSelect={go}
            onPrev={stepper.prev}
            onNext={stepper.next}
            canPrev={stepper.canPrev}
            canNext={stepper.canNext}
            stepping={stepper.busy || tm.resolving}
            stepError={stepper.error}
            position={tm.snapshots.data ? { index: stepper.index, total: tm.snapshots.data.length } : undefined}
            toolbarExtra={
              <button
                className={`icon-btn h-8 w-8 ${fav ? '!border-warn/50 !text-warn' : ''}`}
                onClick={() => toggleFavoriteSnapshot(url, shown.timestamp)}
                aria-pressed={fav}
                aria-label={fav ? 'Remove snapshot from favorites' : 'Save snapshot to favorites'}
              >
                <Star size={14} fill={fav ? 'currentColor' : 'none'} />
              </button>
            }
          />
        ) : tm.resolving ? (
          <LoadingScreen url={url} targetYear={year} />
        ) : (
          <Panel className="px-6">
            <ErrorState
              error={new ArchiveError('not-archived', `No loadable snapshot of ${url} was found around ${year}. Try another year in the Time Machine.`)}
              url={url}
            />
          </Panel>
        )}
      </div>
    </div>
  );
}
