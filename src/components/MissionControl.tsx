import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowUpRight, Database, Layers, Shield, Zap } from 'lucide-react';
import { Panel, PanelLabel } from './ui/Panel';
import { LogoMark } from './Logo';
import { SiteGlyph } from './SiteGlyph';
import { CURATED_SITES } from '../data/curated';
import { useUserData } from '../context/UserDataContext';
import { relativeTime } from '../utils/time';

const reveal = {
  initial: { opacity: 0, y: 30 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-80px' },
};

/** Dashboard-style bento grid introducing the machine. */
export function MissionControl() {
  const navigate = useNavigate();
  const { history } = useUserData();
  const recent = history.slice(0, 4);

  return (
    <section className="relative mx-auto max-w-[1400px] px-4 py-24 sm:px-6" aria-labelledby="mc-title">
      <motion.div {...reveal} transition={{ duration: 0.8 }} className="mb-10 flex flex-wrap items-end justify-between gap-4">
        <h2 id="mc-title" className="font-display text-4xl font-bold tracking-tighter sm:text-6xl">
          Mission <span className="text-outline">control.</span>
        </h2>
        <Link to="/machine" className="btn btn-ghost">
          Open the machine <ArrowUpRight size={14} />
        </Link>
      </motion.div>

      <div className="grid auto-rows-[minmax(180px,auto)] gap-5 md:grid-cols-6 lg:grid-cols-12">
        {/* Machine card */}
        <motion.div {...reveal} transition={{ duration: 0.8 }} className="md:col-span-6 lg:col-span-6 lg:row-span-2">
          <Panel className="relative h-full overflow-hidden p-7">
            <div className="flex items-start justify-between">
              <h3 className="font-display text-4xl font-bold tracking-tight">Time machine</h3>
              <span className="flex items-center gap-2 font-mono text-sm text-signal">
                <span className="h-2 w-2 rounded-full bg-signal shadow-[0_0_10px_#e9c07a]" /> online
              </span>
            </div>
            <div className="pointer-events-none absolute -bottom-36 -left-36 opacity-50">
              <div className="absolute inset-10 rounded-full bg-volt/30 blur-3xl" />
              <div className="relative animate-[spin_60s_linear_infinite]">
                <LogoMark size={360} />
              </div>
            </div>
            <div className="relative ml-auto mt-10 max-w-[300px] sm:mt-24">
              <PanelLabel className="mb-3">Specifications</PanelLabel>
              <dl className="divide-y divide-line text-[13px]">
                {[
                  ['Range', '1996 → 2026'],
                  ['Source', 'Wayback Machine'],
                  ['Index', 'CDX + availability API'],
                  ['Precision', 'Single day'],
                ].map(([k, v]) => (
                  <div key={k} className="flex justify-between py-3">
                    <dt className="text-soft">{k}</dt>
                    <dd className="font-mono text-white">{v}</dd>
                  </div>
                ))}
                <div className="flex items-center justify-between py-3">
                  <dt className="text-soft">Frame-bust shield</dt>
                  <dd>
                    <span className="flex h-6 w-11 items-center rounded-full bg-signal p-0.5 shadow-[0_0_14px_-2px_#e9c07a]" aria-label="On">
                      <span className="ml-auto h-5 w-5 rounded-full bg-white" />
                    </span>
                  </dd>
                </div>
              </dl>
            </div>
          </Panel>
        </motion.div>

        {/* Feature cards */}
        {[
          { icon: Database, title: 'Real snapshots only', text: 'Every date, count and page comes from the Internet Archive — nothing is simulated.' },
          { icon: Layers, title: 'Compare eras', text: 'Wipe between 2005 and today, or line up four decades side by side.' },
        ].map((f, i) => (
          <motion.div key={f.title} {...reveal} transition={{ duration: 0.8, delay: 0.1 + i * 0.08 }} className="md:col-span-3 lg:col-span-3">
            <Panel className="flex h-full flex-col p-6">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-violet/40 bg-violet/15 text-violet-2 shadow-[0_0_30px_-8px_#a3121e]">
                <f.icon size={18} />
              </div>
              <h3 className="mt-auto pt-6 font-display text-xl font-bold">{f.title}</h3>
              <p className="mt-2 text-[13px] leading-relaxed text-soft">{f.text}</p>
            </Panel>
          </motion.div>
        ))}

        {/* Destinations */}
        <motion.div {...reveal} transition={{ duration: 0.8, delay: 0.2 }} className="md:col-span-6 lg:col-span-6">
          <Panel className="h-full p-6">
            <div className="flex items-center justify-between">
              <PanelLabel>Quick destinations · {CURATED_SITES.length}</PanelLabel>
              <Link to="/explore" className="chip hover:border-violet/60 hover:text-white">
                All
              </Link>
            </div>
            <div className="mt-5 grid grid-cols-3 gap-2 sm:grid-cols-6">
              {CURATED_SITES.slice(0, 6).map((s) => (
                <button
                  key={s.url}
                  onClick={() => navigate(`/machine?url=${s.url}&year=${Math.max(1996, s.founded + 1)}`)}
                  className="group flex flex-col items-center gap-2 rounded-2xl border border-transparent p-3 transition-all hover:border-line-2 hover:bg-white/[0.03]"
                >
                  <span className="transition-transform duration-300 group-hover:-translate-y-1 group-hover:scale-110">
                    <SiteGlyph url={s.url} size={46} />
                  </span>
                  <span className="text-[11px] text-soft">{s.name}</span>
                  <span className="font-mono text-[10px] text-mute">{Math.max(1996, s.founded + 1)}</span>
                </button>
              ))}
            </div>
          </Panel>
        </motion.div>

        {/* Recent journeys */}
        <motion.div {...reveal} transition={{ duration: 0.8 }} className="md:col-span-3 lg:col-span-5">
          <Panel className="h-full p-6">
            <PanelLabel className="mb-4">Last journeys</PanelLabel>
            {recent.length === 0 ? (
              <p className="text-[13px] text-mute">No trips yet. Your travel log lives only in this browser.</p>
            ) : (
              <ul className="space-y-1">
                {recent.map((h) => (
                  <li key={h.visitedAt}>
                    <Link
                      to={`/machine?url=${encodeURIComponent(h.url)}&year=${h.year}${h.timestamp ? `&ts=${h.timestamp}` : ''}`}
                      className="flex items-center gap-3 rounded-xl p-2 transition-colors hover:bg-white/[0.04]"
                    >
                      <SiteGlyph url={h.url} size={30} />
                      <span className="min-w-0 flex-1 truncate font-mono text-xs">{h.url}</span>
                      <span className="font-display font-bold text-violet-2">{h.year}</span>
                      <span className="w-14 text-right text-[10px] text-mute">{relativeTime(h.visitedAt)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </motion.div>

        {/* How it works */}
        <motion.div {...reveal} transition={{ duration: 0.8, delay: 0.1 }} className="md:col-span-3 lg:col-span-7">
          <Panel className="h-full p-6">
            <PanelLabel className="mb-5">Operating procedure</PanelLabel>
            <ol className="grid gap-4 sm:grid-cols-3">
              {[
                { icon: Zap, t: 'Enter a URL', d: 'Any public website address.' },
                { icon: Layers, t: 'Pick a year', d: 'Drag the timeline; markers show real capture density.' },
                { icon: Shield, t: 'Step inside', d: 'Browse the archived page in a sandboxed viewer.' },
              ].map((s, i) => (
                <li key={s.t} className="relative rounded-2xl border border-line bg-white/[0.02] p-4">
                  <div className="font-mono text-[10px] text-mute">0{i + 1}</div>
                  <s.icon size={16} className="mt-3 text-violet-2" />
                  <div className="mt-2 font-display font-bold">{s.t}</div>
                  <div className="mt-1 text-[12px] text-soft">{s.d}</div>
                </li>
              ))}
            </ol>
          </Panel>
        </motion.div>
      </div>
    </section>
  );
}
