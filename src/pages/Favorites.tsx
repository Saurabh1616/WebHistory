import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Clock, Copy, ExternalLink, History, Star, Trash2, X } from 'lucide-react';
import { useUserData } from '../context/UserDataContext';
import { Panel, PanelLabel } from '../components/ui/Panel';
import { SiteGlyph } from '../components/SiteGlyph';
import { archiveUrl } from '../services/waybackService';
import { formatTs, relativeTime } from '../utils/time';
import { useCopy } from '../hooks/useCopy';

type Tab = 'sites' | 'snapshots' | 'history';

export default function Favorites() {
  const { favoriteSites, favoriteSnapshots, history, toggleFavoriteSite, toggleFavoriteSnapshot, clearHistory, removeHistory } = useUserData();
  const [tab, setTab] = useState<Tab>('sites');
  const [confirmClear, setConfirmClear] = useState(false);
  const { copied, copy } = useCopy();

  const tabs: { id: Tab; label: string; count: number; icon: typeof Star }[] = [
    { id: 'sites', label: 'Favorite sites', count: favoriteSites.length, icon: Star },
    { id: 'snapshots', label: 'Saved snapshots', count: favoriteSnapshots.length, icon: Clock },
    { id: 'history', label: 'Travel log', count: history.length, icon: History },
  ];

  return (
    <div className="mx-auto max-w-[1300px] px-4 pb-24 pt-32 sm:px-6">
      <PanelLabel className="mb-4 text-violet-2">Stored locally on this device</PanelLabel>
      <h1 className="font-display text-5xl font-bold tracking-tighter sm:text-7xl">
        The <span className="text-gradient">vault.</span>
      </h1>

      <div className="mt-10 flex flex-wrap gap-2" role="tablist">
        {tabs.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={`relative flex items-center gap-2 rounded-full border px-4 py-2.5 text-[11px] uppercase tracking-[0.14em] ${tab === t.id ? 'border-violet/60 text-white' : 'border-line text-mute hover:text-white'}`}
          >
            {tab === t.id && <motion.span layoutId="vault-tab" className="absolute inset-0 -z-10 rounded-full bg-violet/25" />}
            <t.icon size={13} /> {t.label} <span className="rounded-full bg-white/10 px-1.5 text-[10px]">{t.count}</span>
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={tab} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} className="mt-8">
          {tab === 'sites' &&
            (favoriteSites.length === 0 ? (
              <Empty text="Star a website in the Time Machine or Explore to pin it here." />
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {favoriteSites.map((f) => (
                  <Panel key={f.url} className="flex items-center gap-4 p-4">
                    <SiteGlyph url={f.url} />
                    <div className="min-w-0 flex-1">
                      <div className="truncate font-display text-lg font-bold">{f.url}</div>
                      <div className="text-[11px] text-mute">Saved {relativeTime(f.addedAt)}</div>
                    </div>
                    <Link to={`/machine?url=${encodeURIComponent(f.url)}`} className="btn btn-primary px-4 py-2 text-[10px]">
                      Travel
                    </Link>
                    <button className="icon-btn" onClick={() => toggleFavoriteSite(f.url)} aria-label={`Remove ${f.url} from favorites`}>
                      <X size={14} />
                    </button>
                  </Panel>
                ))}
              </div>
            ))}

          {tab === 'snapshots' &&
            (favoriteSnapshots.length === 0 ? (
              <Empty text="Use the star in the viewer toolbar to save a specific snapshot." />
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {favoriteSnapshots.map((f) => {
                  const href = archiveUrl(f.timestamp, f.url);
                  const id = `${f.url}-${f.timestamp}`;
                  return (
                    <Panel key={id} className="p-5">
                      <div className="flex items-start gap-3">
                        <SiteGlyph url={f.url} size={40} />
                        <div className="min-w-0 flex-1">
                          <div className="truncate font-mono text-sm text-soft">{f.url}</div>
                          <div className="font-display text-3xl font-bold text-gradient">{f.timestamp.slice(0, 4)}</div>
                          <div className="text-xs text-mute">{formatTs(f.timestamp)}</div>
                        </div>
                        <button className="icon-btn" onClick={() => toggleFavoriteSnapshot(f.url, f.timestamp)} aria-label="Remove saved snapshot">
                          <X size={14} />
                        </button>
                      </div>
                      <div className="mt-4 flex gap-2">
                        <Link to={`/view?url=${encodeURIComponent(f.url)}&ts=${f.timestamp}`} className="btn btn-primary flex-1 px-3 py-2 text-[10px]">
                          View
                        </Link>
                        <button className="icon-btn h-9 w-9" onClick={() => copy(href, id)} aria-label="Copy snapshot URL">
                          {copied === id ? <Check size={14} className="text-signal" /> : <Copy size={14} />}
                        </button>
                        <a className="icon-btn h-9 w-9" href={href} target="_blank" rel="noreferrer" aria-label="Open archived site in new tab">
                          <ExternalLink size={14} />
                        </a>
                      </div>
                    </Panel>
                  );
                })}
              </div>
            ))}

          {tab === 'history' &&
            (history.length === 0 ? (
              <Empty text="Your journeys will be logged here as you travel." />
            ) : (
              <Panel className="p-2 sm:p-4">
                <div className="flex items-center justify-between px-3 pb-3 pt-2">
                  <div className="label">{history.length} journeys</div>
                  {confirmClear ? (
                    <div className="flex items-center gap-2 text-xs">
                      <span className="text-soft">Clear the whole travel log?</span>
                      <button className="btn rounded-full bg-danger/20 px-3 py-1.5 text-[10px] text-danger hover:bg-danger/30" onClick={() => { clearHistory(); setConfirmClear(false); }}>
                        Clear
                      </button>
                      <button className="btn px-3 py-1.5 text-[10px] text-mute hover:text-white" onClick={() => setConfirmClear(false)}>
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button className="btn px-3 py-1.5 text-[10px] text-mute hover:text-danger" onClick={() => setConfirmClear(true)}>
                      <Trash2 size={12} /> Clear log
                    </button>
                  )}
                </div>
                <ul className="divide-y divide-line">
                  {history.map((h) => (
                    <li key={h.visitedAt} className="group flex items-center gap-4 rounded-xl px-3 py-3 hover:bg-white/[0.03]">
                      <SiteGlyph url={h.url} size={34} />
                      <div className="min-w-0 flex-1">
                        <div className="truncate font-mono text-sm">{h.url}</div>
                        <div className="text-[11px] text-mute">
                          {h.timestamp ? formatTs(h.timestamp) : h.year} · visited {relativeTime(h.visitedAt)}
                        </div>
                      </div>
                      <span className="hidden font-display text-xl font-bold text-violet-2 sm:block">{h.year}</span>
                      <Link
                        to={`/machine?url=${encodeURIComponent(h.url)}&year=${h.year}${h.timestamp ? `&ts=${h.timestamp}` : ''}`}
                        className="btn btn-ghost px-3 py-2 text-[10px]"
                      >
                        Revisit
                      </Link>
                      <button className="icon-btn opacity-60 group-hover:opacity-100" onClick={() => removeHistory(h.visitedAt)} aria-label="Remove from log">
                        <X size={13} />
                      </button>
                    </li>
                  ))}
                </ul>
              </Panel>
            ))}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function Empty({ text }: { text: string }) {
  return (
    <Panel className="flex flex-col items-center px-6 py-16 text-center">
      <div className="mb-4 h-14 w-14 rounded-2xl border border-line-2 bg-white/[0.03]" />
      <p className="max-w-sm text-soft">{text}</p>
      <Link to="/explore" className="btn btn-ghost mt-6">
        Explore destinations
      </Link>
    </Panel>
  );
}
