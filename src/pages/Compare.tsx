import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeftRight, Columns2, ExternalLink, Grid2x2, SplitSquareHorizontal } from 'lucide-react';
import { UrlInput } from '../components/UrlInput';
import { Panel, PanelLabel } from '../components/ui/Panel';
import { CompareCell, SliderCompare } from '../components/ComparisonViewer';
import { LoadingScreen, Spinner } from '../components/LoadingScreen';
import { ErrorState } from '../components/ErrorState';
import { SiteGlyph } from '../components/SiteGlyph';
import { useArchiveSummary, useClosestSnapshot, type AsyncState } from '../hooks/useArchive';
import { normalizeUrl } from '../utils/url';
import { CURATED_SITES } from '../data/curated';
import type { Snapshot } from '../types';

type Pick = number | 'latest';
type Mode = 'slider' | 'side' | 'grid';
const GRID: Pick[] = [2005, 2010, 2015, 'latest'];

const parsePick = (v: string | null, fallback: Pick): Pick => (v === 'latest' ? 'latest' : Number(v) >= 1996 ? Number(v) : fallback);
const tsFor = (p: Pick) => (p === 'latest' ? undefined : `${p}0701`);
const labelFor = (p: Pick) => (p === 'latest' ? 'Today' : String(p));

export default function Compare() {
  const [params, setParams] = useSearchParams();
  const url = normalizeUrl(params.get('url') ?? '');
  const a = parsePick(params.get('a'), 2005);
  const b = parsePick(params.get('b'), 'latest');
  const mode = (['slider', 'side', 'grid'].includes(params.get('mode') ?? '') ? params.get('mode') : 'slider') as Mode;
  const [retry, setRetry] = useState(0);

  const summary = useArchiveSummary(url, retry);
  const ready = !!summary.data;
  const snapA = useClosestSnapshot(ready ? url : null, tsFor(a));
  const snapB = useClosestSnapshot(ready ? url : null, tsFor(b));
  const g0 = useClosestSnapshot(ready && mode === 'grid' ? url : null, tsFor(GRID[0]));
  const g1 = useClosestSnapshot(ready && mode === 'grid' ? url : null, tsFor(GRID[1]));
  const g2 = useClosestSnapshot(ready && mode === 'grid' ? url : null, tsFor(GRID[2]));
  const g3 = useClosestSnapshot(ready && mode === 'grid' ? url : null, tsFor(GRID[3]));
  const grid = [g0, g1, g2, g3];

  const set = (next: Record<string, string>) =>
    setParams(
      (p) => {
        const n = new URLSearchParams(p);
        Object.entries(next).forEach(([k, v]) => n.set(k, v));
        return n;
      },
      { replace: true },
    );

  const years = useMemo(() => summary.data?.years.map((y) => y.year) ?? [], [summary.data]);

  if (!url) {
    return (
      <div className="mx-auto max-w-[1100px] px-4 pb-24 pt-32 sm:px-6">
        <Header />
        <Panel className="mt-8 p-6 sm:p-10">
          <UrlInput onSubmit={(u) => setParams({ url: u, a: '2005', b: 'latest', mode: 'slider' })} autoFocus placeholder="Which website should we compare across time?">
            <button type="submit" className="btn btn-primary w-full sm:w-auto">
              <ArrowLeftRight size={14} /> Compare
            </button>
          </UrlInput>
          <div className="mt-6 flex flex-wrap gap-2">
            {CURATED_SITES.slice(0, 8).map((s) => (
              <button key={s.url} className="chip hover:border-violet/60 hover:text-white" onClick={() => setParams({ url: s.url, a: '2005', b: 'latest', mode: 'slider' })}>
                {s.name}
              </button>
            ))}
          </div>
        </Panel>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1600px] px-4 pb-24 pt-28 sm:px-6">
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end">
        <div className="flex min-w-0 items-center gap-4">
          <SiteGlyph url={url} size={52} />
          <div className="min-w-0">
            <div className="label">Website evolution</div>
            <h1 className="truncate font-display text-3xl font-bold tracking-tight sm:text-4xl">{url}</h1>
          </div>
        </div>
        <div className="shrink-0 lg:ml-auto lg:w-[420px]">
          <UrlInput key={url} initial={url} size="md" onSubmit={(u) => set({ url: u })}>
            <button type="submit" className="btn btn-primary px-5 py-2.5">
              Load
            </button>
          </UrlInput>
        </div>
      </div>

      {summary.loading ? (
        <LoadingScreen url={url} />
      ) : summary.error ? (
        <Panel className="px-6">
          <ErrorState error={summary.error} url={url} onRetry={() => setRetry((r) => r + 1)} />
        </Panel>
      ) : (
        <>
          {/* Controls */}
          <Panel className="mb-5 flex flex-col gap-4 p-4 md:flex-row md:items-center">
            <div className="flex gap-1 rounded-full border border-line bg-black/40 p-1" role="tablist" aria-label="Comparison mode">
              {(
                [
                  ['slider', 'Slider', SplitSquareHorizontal],
                  ['side', 'Side by side', Columns2],
                  ['grid', '2005 → Today', Grid2x2],
                ] as const
              ).map(([m, label, Icon]) => (
                <button
                  key={m}
                  role="tab"
                  aria-selected={mode === m}
                  onClick={() => set({ mode: m })}
                  className={`relative flex items-center gap-2 whitespace-nowrap rounded-full px-4 py-2 text-[11px] uppercase tracking-[0.14em] ${mode === m ? 'text-white' : 'text-mute hover:text-white'}`}
                >
                  {mode === m && <motion.span layoutId="cmp-mode" className="absolute inset-0 -z-10 rounded-full bg-gradient-to-r from-violet/50 to-volt/40" />}
                  <Icon size={14} /> <span className="hidden sm:inline">{label}</span>
                </button>
              ))}
            </div>

            {mode !== 'grid' && (
              <div className="flex flex-wrap items-center gap-3 md:ml-auto">
                <YearSelect label="Before" value={a} years={years} onChange={(v) => set({ a: String(v) })} />
                <button className="icon-btn" aria-label="Swap snapshots" onClick={() => set({ a: String(b), b: String(a) })}>
                  <ArrowLeftRight size={14} />
                </button>
                <YearSelect label="After" value={b} years={years} onChange={(v) => set({ b: String(v) })} />
              </div>
            )}
            {mode === 'grid' && <p className="text-xs text-mute md:ml-auto">Closest captures to mid-2005, 2010, 2015 and the most recent capture.</p>}
          </Panel>

          <AnimatePresence mode="wait">
            <motion.div key={mode} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} transition={{ duration: 0.35 }}>
              {mode === 'slider' && (
                <Resolve states={[snapA, snapB]} url={url} height="h-[74vh] min-h-[460px]">
                  {([sa, sb]) => (
                    <div className="h-[74vh] min-h-[460px] rounded-[22px] border border-line-2 p-1.5 shadow-[0_40px_120px_-40px_rgba(99,102,241,.5)]">
                      <SliderCompare before={sa} after={sb} beforeLabel={labelFor(a)} afterLabel={labelFor(b)} beforeRequested={a} afterRequested={b} />
                    </div>
                  )}
                </Resolve>
              )}
              {mode === 'side' && (
                <Resolve states={[snapA, snapB]} url={url} height="h-[74vh] min-h-[460px]">
                  {([sa, sb]) => (
                    <div className="grid h-[150vh] gap-4 md:h-[74vh] md:min-h-[460px] md:grid-cols-2">
                      <CompareCell snapshot={sa} label={labelFor(a)} requested={a} />
                      <CompareCell snapshot={sb} label={labelFor(b)} requested={b} />
                    </div>
                  )}
                </Resolve>
              )}
              {mode === 'grid' && (
                <div className="grid gap-4 md:grid-cols-2">
                  {grid.map((st, i) => (
                    <div key={i} className="h-[46vh] min-h-[320px]">
                      <Resolve states={[st]} url={url} height="h-full">
                        {([s]) => <CompareCell snapshot={s} label={labelFor(GRID[i])} requested={GRID[i]} />}
                      </Resolve>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-xs text-mute">
            <p className="max-w-2xl">
              “Today” is the most recent Wayback capture — most live websites refuse to be embedded in other pages, so the latest archived copy is the closest honest preview.
            </p>
            <div className="flex gap-2">
              <a href={`https://${url}`} target="_blank" rel="noreferrer" className="btn btn-ghost px-4 py-2 text-[10px]">
                Visit live site <ExternalLink size={12} />
              </a>
              <Link to={`/machine?url=${encodeURIComponent(url)}&year=${a === 'latest' ? new Date().getFullYear() : a}`} className="btn btn-ghost px-4 py-2 text-[10px]">
                Open in time machine
              </Link>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function Header() {
  return (
    <div className="text-center">
      <PanelLabel className="mb-4 justify-center text-violet-2">Website evolution</PanelLabel>
      <h1 className="font-display text-5xl font-bold tracking-tighter sm:text-7xl">
        Then <span className="text-outline">vs</span> <span className="text-gradient">now.</span>
      </h1>
      <p className="mx-auto mt-4 max-w-lg text-soft">Wipe between two eras of the same website, view them side by side, or watch two decades unfold in a grid.</p>
    </div>
  );
}

function YearSelect({ label, value, years, onChange }: { label: string; value: Pick; years: number[]; onChange: (v: Pick) => void }) {
  return (
    <label className="flex items-center gap-2 rounded-full border border-line bg-black/40 py-1 pl-4 pr-1">
      <span className="label">{label}</span>
      <select
        value={String(value)}
        onChange={(e) => onChange(e.target.value === 'latest' ? 'latest' : Number(e.target.value))}
        className="cursor-pointer rounded-full bg-violet/20 px-3 py-1.5 font-mono text-sm text-white outline-none [color-scheme:dark] focus-visible:ring-2 focus-visible:ring-violet-2"
      >
        {typeof value === 'number' && !years.includes(value) && <option value={value}>{value} (no captures)</option>}
        {years.map((y) => (
          <option key={y} value={y}>
            {y}
          </option>
        ))}
        <option value="latest">Today (latest)</option>
      </select>
    </label>
  );
}

function Resolve({ states, url, height, children }: { states: AsyncState<Snapshot | null>[]; url: string; height: string; children: (s: Snapshot[]) => React.ReactNode }) {
  const err = states.find((s) => s.error)?.error;
  if (err) {
    return (
      <Panel className={`flex items-center justify-center px-4 ${height}`}>
        <ErrorState error={err} url={url} compact />
      </Panel>
    );
  }
  if (states.some((s) => s.loading)) {
    return (
      <Panel className={`flex flex-col items-center justify-center gap-3 ${height}`}>
        <Spinner size={26} />
        <div className="label">Locating snapshots…</div>
      </Panel>
    );
  }
  if (states.some((s) => !s.data)) {
    return (
      <Panel className={`flex items-center justify-center p-6 text-center ${height}`}>
        <div>
          <div className="label mb-2 text-warn">No snapshot found</div>
          <p className="text-sm text-soft">The Wayback availability service returned no capture near this date.</p>
        </div>
      </Panel>
    );
  }
  return <>{children(states.map((s) => s.data!))}</>;
}
