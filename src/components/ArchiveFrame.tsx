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
        className={`block border-0 transition-opacity duration-500 ${loaded ? 'opacity-100' : 'opacity-0'} ${interactive ? '' : 'pointer-events-none'}`}
        tabIndex={interactive ? 0 : -1}
      />

      <AnimatePresence>
        {!loaded && (
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.4 } }}
            className="absolute inset-0 flex flex-col items-center justify-center gap-4 overflow-hidden bg-paper-2"
          >
            <div className="scanlines absolute inset-0" />
            <div className="relative h-px w-40 overflow-hidden bg-ink/15">
              <div className="h-full w-2/5 animate-[progress_1.1s_cubic-bezier(.6,0,.4,1)_infinite] bg-accent" />
            </div>
            <div className="relative text-center">
              <div className="font-display text-2xl italic text-ink">Developing the print…</div>
              <div className="label mt-1">Retrieving capture from the archive</div>
              {slow && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-4 max-w-xs px-4 text-[13px] leading-relaxed text-soft">
                  This capture is slow to load — archived pages can be heavy or partially broken.
                  <a
                    href={externalHref}
                    target="_blank"
                    rel="noreferrer"
                    className="pointer-events-auto mt-3 flex items-center justify-center gap-1.5 font-medium text-accent underline underline-offset-4 hover:text-ink"
                  >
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
