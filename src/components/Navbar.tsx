import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { LogoMark } from './Logo';
import { useUserData } from '../context/UserDataContext';

const LINKS = [
  { to: '/', label: 'Index' },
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
      {now.toISOString().slice(11, 19)} UTC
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
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className={`fixed inset-x-0 top-0 z-50 border-b transition-colors duration-300 ${scrolled || open ? 'border-line-2 bg-paper/95' : 'border-transparent bg-transparent'}`}>
      <nav aria-label="Primary" className="mx-auto flex h-16 max-w-[1400px] items-center justify-between px-4 sm:px-6">
        <Link to="/" className="group flex items-center gap-3" aria-label="Internet Time Machine — home">
          <span className="transition-transform duration-700 group-hover:rotate-[60deg]">
            <LogoMark size={30} />
          </span>
          <span className="font-display text-[22px] leading-none">
            Internet <em className="text-accent">Time Machine</em>
          </span>
        </Link>

        <ul className="hidden items-center gap-7 md:flex">
          {LINKS.map((l) => (
            <li key={l.to}>
              <NavLink to={l.to} end={l.to === '/'} className={({ isActive }) => `relative block py-2 text-[14px] transition-colors ${isActive ? 'text-ink' : 'text-mute hover:text-ink'}`}>
                {({ isActive }) => (
                  <>
                    {l.label}
                    {l.to === '/favorites' && favCount > 0 && <sup className="ml-0.5 font-mono text-[10px] text-accent">{favCount}</sup>}
                    {isActive && <motion.span layoutId="nav-rule" className="absolute inset-x-0 -bottom-0.5 h-[2px] bg-accent" transition={{ type: 'spring', stiffness: 400, damping: 34 }} />}
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-2 font-mono text-[11px] text-mute lg:flex">
            <span className="h-1.5 w-1.5 rounded-full bg-signal" />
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
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-t border-line px-4 md:hidden"
          >
            {LINKS.map((l) => (
              <li key={l.to} className="border-b border-line last:border-0">
                <NavLink to={l.to} end={l.to === '/'} className={({ isActive }) => `block py-4 font-display text-2xl ${isActive ? 'text-accent' : 'text-ink'}`}>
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
