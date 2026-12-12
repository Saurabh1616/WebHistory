import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useSpring, useTransform } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';

const ERAS = [
  { year: 1996, title: 'The Archive begins', text: 'The Internet Archive is founded and starts crawling the public web.', url: 'archive.org', go: 1997 },
  { year: 1998, title: 'Search gets good', text: 'Google launches from a garage with a famously empty homepage.', url: 'google.com', go: 1998 },
  { year: 2001, title: 'The free encyclopedia', text: 'Wikipedia goes live, and the Wayback Machine opens to the public.', url: 'wikipedia.org', go: 2001 },
  { year: 2004, title: 'Social goes mainstream', text: 'TheFacebook launches at Harvard; MySpace is already huge.', url: 'myspace.com', go: 2005 },
  { year: 2005, title: 'Broadcast yourself', text: 'YouTube and Reddit both launch. Web 2.0 is in full swing.', url: 'youtube.com', go: 2005 },
  { year: 2007, title: 'The web goes pocket-sized', text: 'The iPhone arrives and websites start thinking about small screens.', url: 'apple.com', go: 2007 },
  { year: 2009, title: 'Neighborhoods close', text: 'GeoCities shuts down in the US, taking millions of homepages with it.', url: 'geocities.com', go: 2009 },
  { year: 2010, title: 'Responsive web design', text: 'Layouts learn to bend to any screen. Fixed 960px grids begin to fade.', url: 'microsoft.com', go: 2010 },
  { year: 2020, title: 'Flash is switched off', text: 'Adobe ends Flash Player support on Dec 31, closing an era of web games.', url: 'newgrounds.com', go: 2020 },
  { year: 2022, title: 'The AI interface', text: 'Conversational AI arrives on the web and homepages start to change again.', url: 'openai.com', go: 2023 },
];

/** Scroll-driven horizontal journey through landmark years. */
export function ErasTimeline() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const smooth = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.4 });
  const x = useTransform(smooth, [0, 1], ['0%', '-72%']);
  const progress = useTransform(smooth, [0, 1], ['0%', '100%']);
  const yearNum = useTransform(smooth, (v) => Math.round(1996 + v * 30));

  return (
    <section ref={ref} className="relative h-[320vh]" aria-labelledby="eras-title">
      <div className="sticky top-0 flex h-[100svh] flex-col justify-center overflow-hidden">
        <div className="mx-auto mb-10 flex w-full max-w-[1400px] items-end justify-between gap-6 px-4 sm:px-6">
          <div>
            <div className="label mb-4 text-violet-2">Scroll to travel</div>
            <h2 id="eras-title" className="font-display text-4xl font-bold leading-[0.95] tracking-tighter sm:text-6xl">
              Three decades,
              <br />
              <span className="text-outline">one timeline.</span>
            </h2>
          </div>
          <motion.div className="hidden font-display text-[120px] font-bold leading-none tracking-tighter text-white/[0.06] tabular-nums md:block">
            <motion.span>{yearNum}</motion.span>
          </motion.div>
        </div>

        <div className="relative">
          <div className="absolute inset-x-0 top-[34px] h-px bg-white/10" />
          <motion.div className="absolute left-0 top-[34px] h-px bg-gradient-to-r from-violet via-cyan to-volt shadow-[0_0_12px_#a3121e]" style={{ width: progress }} />
          <motion.div style={{ x }} className="flex w-max gap-6 pl-[max(1rem,calc((100vw-1400px)/2+1.5rem))] pr-[30vw]">
            {ERAS.map((e) => (
              <div key={e.year} className="w-[78vw] max-w-[360px] shrink-0 sm:w-[340px]">
                <div className="mb-6 flex items-center gap-3">
                  <span className="relative z-10 h-[14px] w-[14px] rotate-45 border-2 border-violet-2 bg-void shadow-[0_0_16px_#a3121e]" />
                  <span className="font-mono text-xs text-mute">{e.year}</span>
                </div>
                <div className="panel spotlight group p-6 transition-transform duration-500 hover:-translate-y-1">
                  <div className="font-display text-6xl font-bold tracking-tighter text-gradient">{e.year}</div>
                  <h3 className="mt-3 font-display text-xl font-bold">{e.title}</h3>
                  <p className="mt-2 min-h-[60px] text-[13px] leading-relaxed text-soft">{e.text}</p>
                  <Link to={`/machine?url=${e.url}&year=${e.go}`} className="mt-5 inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-violet-2 hover:text-white">
                    Visit {e.url} in {e.go} <ArrowUpRight size={12} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </Link>
                </div>
              </div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
