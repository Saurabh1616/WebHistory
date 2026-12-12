import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ExternalLink } from 'lucide-react';

interface Props {
  /** Wayback playback URL to frame (prefer the `if_` variant). */
  src: string;
  /** Normal (toolbar) Wayback URL for the "open in new tab" escape hatch. */
  externalHref: string;
  title: string;
  /** Render the page at a virtual desktop width and scale it to fit. */
  virtualWidth?: number;
  interactive?: boolean;
  lazy?: boolean;
  className?: string;
  onLoaded?: () => void;
}

/**
 * Sandboxed iframe for an archived page. The sandbox deliberately omits
 * `allow-top-navigation` so old frame-busting scripts can't hijack the app.
 * Cross-origin frames can't report failures, so after a while we surface a
 * hint + "open in new tab" instead of pretending it worked.
 */
export function ArchiveFrame({ src, externalHref, title, virtualWidth, interactive = true, lazy = false, className = '', onLoaded }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [height, setHeight] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    setLoaded(false);
    setSlow(false);
    const t = setTimeout(() => setSlow(true), 14000);
    return () => clearTimeout(t);
  }, [src]);

  useEffect(() => {
    if (!virtualWidth || !wrapRef.current) return;
    const el = wrapRef.current;
    const ro = new ResizeObserver(([entry]) => {
      const { width, height: h } = entry.contentRect;
      setScale(width / virtualWidth);
      setHeight(h);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [virtualWidth]);

  const frameStyle = virtualWidth
    ? { width: virtualWidth, height: scale ? height / scale : '100%', transform: `scale(${scale})`, transformOrigin: '0 0' }
    : { width: '100%', height: '100%' };

  return (
    <div ref={wrapRef} className={`relative h-full w-full overflow-hidden bg-white ${className}`}>
      <iframe
        key={src}
        src={src}
        title={title}
        loading={lazy ? 'lazy' : 'eager'}
        referrerPolicy="no-referrer"
        sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox"
        onLoad={() => {
          setLoaded(true);
          onLoaded?.();
        }}
        style={frameStyle}
        className={`block border-0 transition-opacity duration-700 ${loaded ? 'opacity-100' : 'opacity-0'} ${interactive ? '' : 'pointer-events-none'}`}
        tabIndex={interactive ? 0 : -1}
      />

      <AnimatePresence>
        {!loaded && (
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.5 } }}
            className="absolute inset-0 flex flex-col items-center justify-center gap-4 overflow-hidden bg-ink"
          >
            <div className="scanlines absolute inset-0 opacity-60" />
            <div className="absolute inset-x-0 top-0 h-1/3 animate-scan bg-gradient-to-b from-transparent via-violet/15 to-transparent" />
            <div className="relative flex h-14 w-14 items-center justify-center">
              <span className="absolute inset-0 animate-spin rounded-full border-2 border-transparent border-t-violet-2 border-r-volt" />
              <span className="absolute inset-2 animate-[spin-rev_1.6s_linear_infinite] rounded-full border border-dashed border-white/20" />
              <span className="h-2.5 w-2.5 rounded-full bg-white shadow-[0_0_20px_white]" />
            </div>
            <div className="relative text-center">
              <div className="label text-violet-2">Materialising snapshot</div>
              {slow && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-3 max-w-xs px-4 text-xs leading-relaxed text-mute">
                  This capture is slow to load — archived pages can be heavy or partially broken.
                  <a href={externalHref} target="_blank" rel="noreferrer" className="pointer-events-auto mt-3 flex items-center justify-center gap-1.5 text-violet-2 hover:text-white">
                    Open archived site in new tab <ExternalLink size={12} />
                  </a>
                </motion.div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
