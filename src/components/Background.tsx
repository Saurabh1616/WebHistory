import { AnimatePresence, motion } from 'framer-motion';
import { useWarp } from '../context/WarpContext';

/**
 * Paper stock: faint column rules (like a broadsheet grid) and print grain.
 * While the app is "travelling" (fetching archive data) a thin burgundy
 * progress rule runs along the top edge of the page.
 */
export function Background() {
  const { warping } = useWarp();
  return (
    <>
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
        <div className="bg-columns absolute inset-0" />
        <div className="bg-noise absolute inset-0" />
      </div>
      <AnimatePresence>
        {warping && (
          <motion.div
            key="progress"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[2px] overflow-hidden bg-accent/15"
            aria-hidden="true"
          >
            <div className="h-full w-2/5 animate-[progress_1.1s_cubic-bezier(.6,0,.4,1)_infinite] bg-accent" />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
