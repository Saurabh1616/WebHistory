import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { LogoMark } from './Logo';
import { useUserData } from '../context/UserDataContext';

const LINKS = [
  { to: '/', label: 'Home' },
  { to: '/machine', label: 'Time Machine' },
  { to: '/compare', label: 'Compare' },
  { to: '/explore', label: 'Explore' },
  { to: '/favorites', label: 'Vault' },
];

function UtcClock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  return (
    <span className="tabular-nums" aria-label="Current UTC time">
      {now.toISOString().slice(0, 10)} · {now.toISOString().slice(11, 19)} UTC
    </span>
  );
}

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { favoriteSites, favoriteSnapshots } = useUserData();
  const { pathname } = useLocation();
  const favCount = favoriteSites.length + favoriteSnapshots.length;

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-6 sm:pt-4">
      <nav
        aria-label="Primary"
        className={`mx-auto flex max-w-[1400px] items-center justify-between rounded-full border px-3 py-2 transition-all duration-500 sm:px-4 ${
          scrolled || open ? 'border-line-2 bg-black/60 backdrop-blur-xl' : 'border-transparent bg-transparent'
        }`}
      >
        <Link to="/" className="group flex items-center gap-3 pr-2" aria-label="Internet Time Machine — home">
          <span className="transition-transform duration-700 group-hover:rotate-[135deg]">
            <LogoMark size={34} />
          </span>
          <span className="hidden font-display text-[15px] font-bold leading-none tracking-tight sm:block">
            INTERNET
            <br />
            <span className="text-mute">TIME MACHINE</span>
          </span>
        </Link>

        <ul className="hidden items-center gap-1 rounded-full border border-line bg-white/[0.02] p-1 md:flex">
          {LINKS.map((l) => (
            <li key={l.to}>
              <NavLink
                to={l.to}
                end={l.to === '/'}
                className={({ isActive }) =>
                  `relative block rounded-full px-4 py-2 text-[11px] uppercase tracking-[0.16em] transition-colors ${isActive ? 'text-white' : 'text-mute hover:text-white'}`
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <motion.span
                        layoutId="nav-pill"
                        className="absolute inset-0 -z-10 rounded-full bg-gradient-to-r from-violet/45 to-volt/30 shadow-[0_0_24px_-6px_rgba(56,189,248,.75)]"
                        transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                      />
                    )}
                    {l.label}
                    {l.to === '/favorites' && favCount > 0 && (
                      <span className="ml-1.5 rounded-full bg-violet/30 px-1.5 py-px text-[10px] text-violet-2">{favCount}</span>
                    )}
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-mute lg:flex">
            <span className="h-1.5 w-1.5 rounded-full bg-signal shadow-[0_0_10px_#34d399]" />
            <UtcClock />
          </div>
          <button className="icon-btn md:hidden" onClick={() => setOpen((o) => !o)} aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open}>
            {open ? <X size={16} /> : <Menu size={16} />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.ul
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            className="panel mx-auto mt-2 max-w-[1400px] p-2 md:hidden"
          >
            {LINKS.map((l) => (
              <li key={l.to}>
                <NavLink
                  to={l.to}
                  end={l.to === '/'}
                  className={({ isActive }) =>
                    `block rounded-2xl px-4 py-3 text-xs uppercase tracking-[0.16em] ${isActive ? 'bg-violet/20 text-white' : 'text-soft'}`
                  }
                >
                  {l.label}
                </NavLink>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </header>
  );
}
