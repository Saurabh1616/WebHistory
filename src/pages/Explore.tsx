import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Search } from 'lucide-react';
import { CATEGORIES, CURATED_SITES } from '../data/curated';
import { WebsiteCard } from '../components/WebsiteCard';
import { PanelLabel } from '../components/ui/Panel';
import { normalizeUrl } from '../utils/url';
import type { CategoryId } from '../types';

export default function Explore() {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const cat = (params.get('cat') ?? 'all') as CategoryId | 'all';
  const [q, setQ] = useState('');

  const sites = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return CURATED_SITES.filter((s) => (cat === 'all' || s.categories.includes(cat)) && (!needle || `${s.name} ${s.url} ${s.description}`.toLowerCase().includes(needle)));
  }, [cat, q]);

  const active = CATEGORIES.find((c) => c.id === cat) ?? CATEGORIES[0];
  const asUrl = normalizeUrl(q);

  return (
    <div className="mx-auto max-w-[1400px] px-4 pb-24 pt-32 sm:px-6">
      <div className="mb-10 grid gap-6 lg:grid-cols-[1fr_auto] lg:items-end">
        <div>
          <PanelLabel className="mb-4 text-violet-2">The archive museum</PanelLabel>
          <h1 className="font-display text-5xl font-bold leading-[0.9] tracking-tighter sm:text-7xl">
            Explore <span className="text-outline">the</span>
            <br />
            <span className="text-gradient">digital past.</span>
          </h1>
        </div>
        <form
          className="relative w-full lg:w-[380px]"
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            if (!sites.length && asUrl) navigate(`/machine?url=${encodeURIComponent(asUrl)}`);
          }}
        >
          <Search size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-mute" aria-hidden="true" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Filter destinations…"
            aria-label="Filter destinations"
            className="w-full rounded-full border border-line-2 bg-black/50 py-3 pl-11 pr-4 font-mono text-sm backdrop-blur placeholder:text-mute focus:border-violet/70 focus:outline-none focus:shadow-[0_0_40px_-10px_#a3121e]"
          />
        </form>
      </div>

      <div className="no-scrollbar -mx-4 mb-4 overflow-x-auto px-4">
        <div className="flex w-max gap-2" role="tablist" aria-label="Categories">
          {CATEGORIES.map((c) => (
            <button
              key={c.id}
              role="tab"
              aria-selected={cat === c.id}
              onClick={() => setParams(c.id === 'all' ? {} : { cat: c.id }, { replace: true })}
              className={`relative rounded-full border px-4 py-2 text-[11px] uppercase tracking-[0.14em] transition-colors ${cat === c.id ? 'border-violet/60 text-white' : 'border-line text-mute hover:text-white'}`}
            >
              {cat === c.id && <motion.span layoutId="cat-pill" className="absolute inset-0 -z-10 rounded-full bg-violet/25 shadow-[0_0_30px_-8px_#a3121e]" />}
              {c.label}
            </button>
          ))}
        </div>
      </div>
      <motion.p key={active.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-8 text-sm text-mute">
        {active.blurb} <span className="text-soft">· {sites.length} destinations</span>
      </motion.p>

      <motion.div layout className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {sites.map((s, i) => (
            <WebsiteCard key={s.url} site={s} index={i} />
          ))}
        </AnimatePresence>
      </motion.div>

      {sites.length === 0 && (
        <div className="py-16 text-center">
          <p className="text-soft">No curated destination matches “{q}”.</p>
          {asUrl && (
            <button className="btn btn-primary mt-5" onClick={() => navigate(`/machine?url=${encodeURIComponent(asUrl)}`)}>
              Travel to {asUrl} anyway
            </button>
          )}
        </div>
      )}
    </div>
  );
}
