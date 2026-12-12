import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Columns2, Copy, ExternalLink, Info, Maximize, Share2, Star, Zap } from 'lucide-react';
import { UrlInput } from '../components/UrlInput';
import { TimeTravelTimeline } from '../components/TimeTravelTimeline';
import { SnapshotViewer } from '../components/SnapshotViewer';
import { SnapshotCalendar } from '../components/SnapshotCalendar';
import { CoverageGauge } from '../components/CoverageGauge';
import { LoadingScreen, Spinner } from '../components/LoadingScreen';
import { ErrorState } from '../components/ErrorState';
import { Panel, PanelLabel } from '../components/ui/Panel';
import { Portal } from '../components/Portal';
import { SiteGlyph } from '../components/SiteGlyph';
import { useTimeMachine } from '../hooks/useTimeMachine';
import { useSnapshotStepper } from '../hooks/useSnapshotStepper';
import { useUserData } from '../context/UserDataContext';
import { useCopy } from '../hooks/useCopy';
import { archiveUrl } from '../services/waybackService';
import { normalizeUrl } from '../utils/url';
import { MAX_YEAR, MIN_YEAR, clampYear, compactNumber, formatTs, yearOf } from '../utils/time';
import { CURATED_SITES } from '../data/curated';
import type { Snapshot } from '../types';

const DEFAULT_YEAR = 2005;

export default function TimeMachine() {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const url = normalizeUrl(params.get('url') ?? '');
  const year = clampYear(Number(params.get('year')) || DEFAULT_YEAR);
  const ts = params.get('ts');
  const date = params.get('date');
  const [retry, setRetry] = useState(0);

  const tm = useTimeMachine(url, year, ts, date, retry);
  const { summary, snapshots, current, effectiveYear, yearShifted } = tm;
  const { recordVisit, isFavoriteSite, toggleFavoriteSite, isFavoriteSnapshot, toggleFavoriteSnapshot, recentSites } = useUserData();
  const { copied, copy } = useCopy();

  // Keep showing the previous snapshot while the next one resolves (no flash of empty).
  const lastShown = useRef<Snapshot | null>(null);
  if (current) lastShown.current = current;
  if (!url) lastShown.current = null;
  const shown = current ?? lastShown.current;

  const update = useCallback(
    (next: Record<string, string | null>) =>
      setParams(
        (p) => {
          const n = new URLSearchParams(p);
          for (const [k, v] of Object.entries(next)) (v === null ? n.delete(k) : n.set(k, v));
          return n;
        },
        { replace: true },
      ),
    [setParams],
  );

  const goSnapshot = useCallback(
    (s: Snapshot) => update({ year: String(yearOf(s.timestamp)), ts: s.timestamp, date: null }),
    [update],
  );
  const stepper = useSnapshotStepper(url, summary.data, snapshots.data, current, goSnapshot);

  useEffect(() => {
    if (url && current) recordVisit({ url, year: yearOf(current.timestamp), timestamp: current.timestamp });
  }, [url, current, recordVisit]);

  // ── Empty state ──────────────────────────────────────────────
  if (!url) {
    return (
      <div className="mx-auto max-w-[1400px] px-4 pb-24 pt-28 sm:px-6">
        <Panel className="overflow-hidden p-6 sm:p-12">
          <div className="grid items-center gap-10 lg:grid-cols-[1.2fr_1fr]">
            <div>
              <PanelLabel className="mb-4 text-violet-2">
                <Zap size={12} /> Chrono-drive idle
              </PanelLabel>
              <h1 className="font-display text-4xl font-bold leading-[0.95] tracking-tighter sm:text-6xl">
                Where are we
                <br />
                <span className="text-gradient">going this time?</span>
              </h1>
              <p className="mt-4 max-w-md text-soft">Enter a website and pick any year between {MIN_YEAR} and {MAX_YEAR}. Every snapshot comes straight from the Internet Archive.</p>
              <div className="mt-8">
                <UrlInput onSubmit={(u) => update({ url: u, year: String(year), ts: null, date: null })} autoFocus>
                  <button type="submit" className="btn btn-primary w-full sm:w-auto">
                    <Zap size={14} /> Initiate
                  </button>
                </UrlInput>
              </div>
              <div className="mt-6 flex flex-wrap gap-2">
                {(recentSites.length ? recentSites : CURATED_SITES.slice(0, 6).map((s) => s.url)).slice(0, 6).map((u) => (
                  <button key={u} onClick={() => update({ url: u, year: String(year) })} className="chip hover:border-violet/60 hover:text-white">
                    {u}
                  </button>
                ))}
              </div>
            </div>
            <div className="hidden justify-center lg:flex">
              <Portal size={420} label="awaiting coordinates" />
            </div>
          </div>
        </Panel>
      </div>
    );
  }

  const yearSummary = summary.data?.years.find((y) => y.year === effectiveYear);
  const shareLink = `${window.location.origin}/machine?url=${encodeURIComponent(url)}&year=${shown ? yearOf(shown.timestamp) : year}${shown ? `&ts=${shown.timestamp}` : ''}`;
  const favSnap = shown ? isFavoriteSnapshot(url, shown.timestamp) : false;

  return (
    <div className="mx-auto max-w-[1400px] px-4 pb-24 pt-28 sm:px-6">
      {/* Header row */}
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center">
        <div className="flex min-w-0 items-center gap-4">
          <SiteGlyph url={url} size={52} />
          <div className="min-w-0">
            <div className="label">Time machine · target</div>
            <h1 className="truncate font-display text-3xl font-bold tracking-tight sm:text-4xl">{url}</h1>
          </div>
          <button
            className={`icon-btn ${isFavoriteSite(url) ? '!border-warn/50 !text-warn' : ''}`}
            onClick={() => toggleFavoriteSite(url)}
            aria-pressed={isFavoriteSite(url)}
            aria-label={isFavoriteSite(url) ? 'Remove site from favorites' : 'Add site to favorites'}
          >
            <Star size={15} fill={isFavoriteSite(url) ? 'currentColor' : 'none'} />
          </button>
        </div>
        <div className="shrink-0 lg:ml-auto lg:w-[460px]">
          <UrlInput key={url} initial={url} size="md" onSubmit={(u) => update({ url: u, ts: null, date: null })}>
            <button type="submit" className="btn btn-primary px-5 py-2.5">
              Jump
            </button>
          </UrlInput>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {summary.loading ? (
          <motion.div key="loading" exit={{ opacity: 0, scale: 0.98 }}>
            <LoadingScreen url={url} targetYear={year} />
          </motion.div>
        ) : summary.error ? (
          <motion.div key="error">
            <Panel className="px-6">
              <ErrorState error={summary.error} url={url} onRetry={() => setRetry((r) => r + 1)} />
            </Panel>
          </motion.div>
        ) : summary.data ? (
          <motion.div key="ready" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }} className="space-y-5">
            {/* Timeline */}
            <Panel className="p-5 sm:p-7">
              <TimeTravelTimeline summary={summary.data} year={year} onChange={(y) => update({ year: String(y), ts: null, date: null })} />
              <AnimatePresence>
                {yearShifted && effectiveYear && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="mt-4 flex items-center gap-2 rounded-xl border border-warn/30 bg-warn/10 px-4 py-2.5 text-xs text-warn">
                      <Info size={14} /> No captures of {url} exist for {year}. Showing the closest archived year: <strong>{effectiveYear}</strong>.
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </Panel>

            <div className="grid gap-5 xl:grid-cols-12">
              {/* Viewer */}
              <div className="xl:col-span-8">
                {shown ? (
                  <SnapshotViewer
                    className="h-[72vh] min-h-[480px]"
                    snapshot={shown}
                    onSelect={goSnapshot}
                    onPrev={stepper.prev}
                    onNext={stepper.next}
                    canPrev={stepper.canPrev}
                    canNext={stepper.canNext}
                    stepping={stepper.busy || tm.resolving}
                    stepError={stepper.error}
                    position={snapshots.data ? { index: stepper.index, total: snapshots.data.length } : undefined}
                    toolbarExtra={
                      <button
                        className={`icon-btn h-8 w-8 ${favSnap ? '!border-warn/50 !text-warn' : ''}`}
                        onClick={() => toggleFavoriteSnapshot(url, shown.timestamp)}
                        aria-pressed={favSnap}
                        aria-label={favSnap ? 'Remove snapshot from favorites' : 'Save snapshot to favorites'}
                        title="Favorite snapshot"
                      >
                        <Star size={14} fill={favSnap ? 'currentColor' : 'none'} />
                      </button>
                    }
                  />
                ) : snapshots.error ? (
                  <Panel className="flex h-[72vh] min-h-[480px] items-center justify-center px-6">
                    <ErrorState error={snapshots.error} url={url} onRetry={() => setRetry((r) => r + 1)} compact />
                  </Panel>
                ) : tm.resolving ? (
                  <Panel className="flex h-[72vh] min-h-[480px] flex-col items-center justify-center gap-4">
                    <Spinner size={28} />
                    <div className="label">Scanning {effectiveYear} for snapshots…</div>
                  </Panel>
                ) : (
                  <Panel className="flex h-[72vh] min-h-[480px] items-center justify-center p-8 text-center">
                    <div>
                      <div className="label mb-2 text-warn">No loadable snapshot</div>
                      <p className="max-w-sm text-sm text-soft">
                        The archive lists captures for {effectiveYear}, but all of them are error pages. Try another year on the timeline.
                      </p>
                    </div>
                  </Panel>
                )}
              </div>

              {/* Side telemetry */}
              <div className="grid gap-5 sm:grid-cols-2 xl:col-span-4 xl:grid-cols-1 xl:content-start">
                <Panel className="p-5">
                  <PanelLabel className="mb-4">
                    <span className="h-1.5 w-1.5 rounded-full bg-signal shadow-[0_0_8px_#34d399]" /> Snapshot telemetry
                  </PanelLabel>
                  {shown ? (
                    <motion.div key={shown.timestamp} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                      <div className="font-display text-2xl font-bold leading-tight">{formatTs(shown.timestamp)}</div>
                      <div className="mt-1 text-xs text-mute">{formatTs(shown.timestamp, 'time')} · HTTP {shown.status}</div>
                      <dl className="mt-4 divide-y divide-line text-xs">
                        <Row k="Archived URL">
                          <a href={archiveUrl(shown.timestamp, shown.original)} target="_blank" rel="noreferrer" className="break-all text-violet-2 hover:text-white">
                            {archiveUrl(shown.timestamp, shown.original).replace('https://', '')}
                          </a>
                        </Row>
                        <Row k="Original">{shown.original}</Row>
                        <Row k={`Days captured in ${effectiveYear}`}>{snapshots.data ? snapshots.data.length : '—'}</Row>
                        <Row k={`Captures in ${effectiveYear}`}>{yearSummary ? yearSummary.captures.toLocaleString() : '—'}</Row>
                      </dl>
                      <div className="mt-4 grid grid-cols-2 gap-2">
                        <button className="btn btn-ghost px-3 py-2.5 text-[10px]" onClick={() => copy(archiveUrl(shown.timestamp, shown.original), 'snap')}>
                          {copied === 'snap' ? <Check size={13} /> : <Copy size={13} />} Copy URL
                        </button>
                        <button
                          className="btn btn-ghost px-3 py-2.5 text-[10px]"
                          onClick={async () => {
                            if (navigator.share && matchMedia('(pointer: coarse)').matches) {
                              try {
                                await navigator.share({ title: `${url} in ${yearOf(shown.timestamp)}`, url: shareLink });
                                return;
                              } catch {
                                /* fall through to copy */
                              }
                            }
                            copy(shareLink, 'share');
                          }}
                        >
                          {copied === 'share' ? <Check size={13} /> : <Share2 size={13} />} Share link
                        </button>
                        <button className="btn btn-ghost px-3 py-2.5 text-[10px]" onClick={() => navigate(`/view?url=${encodeURIComponent(url)}&ts=${shown.timestamp}`)}>
                          <Maximize size={13} /> Viewer
                        </button>
                        <Link className="btn btn-ghost px-3 py-2.5 text-[10px]" to={`/compare?url=${encodeURIComponent(url)}&a=${yearOf(shown.timestamp)}`}>
                          <Columns2 size={13} /> Compare
                        </Link>
                        <a className="btn btn-primary col-span-2 px-3 py-3 text-[10px]" href={archiveUrl(shown.timestamp, shown.original)} target="_blank" rel="noreferrer">
                          Open archived site in new tab <ExternalLink size={13} />
                        </a>
                      </div>
                    </motion.div>
                  ) : (
                    <div className="space-y-2">
                      <div className="skeleton h-7 w-2/3 rounded" />
                      <div className="skeleton h-4 w-1/3 rounded" />
                      <div className="skeleton mt-4 h-24 rounded" />
                    </div>
                  )}
                </Panel>

                <Panel className="p-5">
                  <PanelLabel className="mb-3">Temporal coverage</PanelLabel>
                  <CoverageGauge
                    value={summary.data.years.length}
                    max={MAX_YEAR - MIN_YEAR + 1}
                    label={`${summary.data.years.length} years`}
                    sub={`${compactNumber(summary.data.totalCaptures)} captures total`}
                  />
                  <div className="mt-4 flex justify-between text-[11px] text-mute">
                    <span>First: {summary.data.firstTimestamp ? formatTs(summary.data.firstTimestamp, 'short') : '—'}</span>
                    <span>Last: {summary.data.lastTimestamp ? formatTs(summary.data.lastTimestamp, 'short') : '—'}</span>
                  </div>
                  <div className="mt-4">
                    <div className="label mb-2">Available years</div>
                    <div className="flex flex-wrap gap-1">
                      {summary.data.years.map((y) => (
                        <button
                          key={y.year}
                          onClick={() => update({ year: String(y.year), ts: null, date: null })}
                          className={`rounded-md px-1.5 py-0.5 font-mono text-[10px] tabular-nums transition-colors ${
                            y.year === effectiveYear ? 'bg-violet text-white' : 'bg-white/[0.04] text-soft hover:bg-violet/30'
                          }`}
                          title={`${y.captures.toLocaleString()} captures`}
                        >
                          {y.year}
                        </button>
                      ))}
                    </div>
                  </div>
                </Panel>

                {effectiveYear && snapshots.data && (
                  <Panel className="p-5 sm:col-span-2 xl:col-span-1">
                    <SnapshotCalendar
                      year={effectiveYear}
                      yearSummary={yearSummary}
                      snapshots={snapshots.data}
                      current={current}
                      onPick={goSnapshot}
                      onDate={(d) => update({ date: d, ts: null })}
                    />
                  </Panel>
                )}
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

function Row({ k, children }: { k: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2.5">
      <dt className="shrink-0 text-mute">{k}</dt>
      <dd className="min-w-0 text-right font-mono text-soft">{children}</dd>
    </div>
  );
}
