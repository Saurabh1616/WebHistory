import { Suspense, lazy, useEffect } from 'react';
import { Link, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { Navbar } from './components/Navbar';
import { Background } from './components/Background';
import { Spinner } from './components/LoadingScreen';
import { LogoMark } from './components/Logo';
import Home from './pages/Home';

const TimeMachine = lazy(() => import('./pages/TimeMachine'));
const Viewer = lazy(() => import('./pages/Viewer'));
const Compare = lazy(() => import('./pages/Compare'));
const Explore = lazy(() => import('./pages/Explore'));
const Favorites = lazy(() => import('./pages/Favorites'));

function PageFallback() {
  return (
    <div className="flex min-h-[100svh] items-center justify-center">
      <Spinner size={28} />
    </div>
  );
}

function NotFound() {
  return (
    <div className="flex min-h-[100svh] flex-col items-center justify-center px-6 text-center">
      <div className="label mb-3 text-danger">ERR_404 · lost in time</div>
      <h1 className="font-display text-6xl font-bold tracking-tighter sm:text-8xl">
        This page <span className="text-outline">never</span> existed.
      </h1>
      <p className="mt-4 text-soft">Not even the Wayback Machine has a copy.</p>
      <Link to="/" className="btn btn-primary mt-8">
        Return to the present
      </Link>
    </div>
  );
}

function Footer() {
  return (
    <footer className="relative border-t border-line">
      <div className="mx-auto flex max-w-[1400px] flex-col gap-6 px-4 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex items-center gap-3">
          <LogoMark size={28} />
          <div className="text-xs text-mute">
            Internet Time Machine · snapshots courtesy of the{' '}
            <a href="https://web.archive.org/" target="_blank" rel="noreferrer" className="text-soft underline-offset-4 hover:text-white hover:underline">
              Internet Archive Wayback Machine
            </a>
            . Independent project, not affiliated with the Internet Archive.
          </div>
        </div>
        <a href="https://archive.org/donate" target="_blank" rel="noreferrer" className="chip shrink-0 hover:border-violet/60 hover:text-white">
          Support the Archive
        </a>
      </div>
    </footer>
  );
}

export default function App() {
  const location = useLocation();
  const immersive = location.pathname === '/view';

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [location.pathname]);

  return (
    <MotionConfig reducedMotion="user">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-violet focus:px-4 focus:py-2">
        Skip to content
      </a>
      <Background />
      <Navbar />
      <AnimatePresence mode="wait">
        <motion.main
          id="main"
          key={location.pathname}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="relative min-h-[100svh]"
        >
          <Suspense fallback={<PageFallback />}>
            <Routes location={location}>
              <Route path="/" element={<Home />} />
              <Route path="/machine" element={<TimeMachine />} />
              <Route path="/view" element={<Viewer />} />
              <Route path="/compare" element={<Compare />} />
              <Route path="/explore" element={<Explore />} />
              <Route path="/favorites" element={<Favorites />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </motion.main>
      </AnimatePresence>
      {!immersive && <Footer />}
    </MotionConfig>
  );
}
