import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ArrowUpRight, Columns2, Star } from 'lucide-react';
import type { CuratedSite } from '../types';
import { SiteGlyph } from './SiteGlyph';
import { Panel } from './ui/Panel';
import { useUserData } from '../context/UserDataContext';

export function WebsiteCard({ site, index = 0 }: { site: CuratedSite; index?: number }) {
  const navigate = useNavigate();
  const { isFavoriteSite, toggleFavoriteSite } = useUserData();
  const fav = isFavoriteSite(site.url);
  const startYear = Math.max(1996, site.founded + (site.founded < 1998 ? 1 : 0));

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.45, delay: Math.min(index, 12) * 0.04, ease: [0.16, 1, 0.3, 1] }}
    >
      <Panel className="group flex h-full flex-col p-5 transition-transform duration-500 hover:-translate-y-1">
        <div
          className="pointer-events-none absolute inset-0 rounded-[22px] opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          style={{ background: `radial-gradient(400px circle at 0% 0%, ${site.color}14, transparent 60%)` }}
        />
        <div className="relative flex items-start justify-between">
          <SiteGlyph url={site.url} size={52} />
          <div className="flex items-center gap-2">
            <span className="font-mono text-[11px] text-mute">est. {site.founded}</span>
            <button
              className={`icon-btn h-8 w-8 ${fav ? '!border-warn/50 !text-warn' : ''}`}
              onClick={() => toggleFavoriteSite(site.url)}
              aria-pressed={fav}
              aria-label={fav ? `Remove ${site.name} from favorites` : `Add ${site.name} to favorites`}
            >
              <Star size={13} fill={fav ? 'currentColor' : 'none'} />
            </button>
          </div>
        </div>
        <h3 className="relative mt-5 font-display text-2xl font-bold tracking-tight">{site.name}</h3>
        <div className="relative font-mono text-xs text-mute">{site.url}</div>
        <p className="relative mt-3 flex-1 text-[13px] leading-relaxed text-soft">{site.description}</p>
        <div className="relative mt-5 flex gap-2">
          <button className="btn btn-primary flex-1 px-4 py-2.5 text-[10px]" onClick={() => navigate(`/machine?url=${encodeURIComponent(site.url)}&year=${startYear}`)}>
            Explore <ArrowUpRight size={13} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </button>
          <button className="icon-btn h-10 w-10" onClick={() => navigate(`/compare?url=${encodeURIComponent(site.url)}&mode=grid`)} aria-label={`Compare ${site.name} across years`} title="Compare eras">
            <Columns2 size={14} />
          </button>
        </div>
      </Panel>
    </motion.div>
  );
}
