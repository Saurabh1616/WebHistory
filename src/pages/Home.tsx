import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { Hero } from '../components/Hero';
import { MissionControl } from '../components/MissionControl';
import { EvolutionShowcase } from '../components/EvolutionShowcase';
import { ErasTimeline } from '../components/ErasTimeline';
import { Portal } from '../components/Portal';

export default function Home() {
  return (
    <>
      <Hero />
      <MissionControl />
      <EvolutionShowcase />
      <ErasTimeline />

      <section className="relative mx-auto max-w-[1400px] px-4 py-32 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.9 }}
          className="panel relative overflow-hidden px-6 py-20 text-center sm:px-16"
        >
          <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 opacity-40">
            <Portal size={700} />
          </div>
          <div className="relative">
            <div className="label mb-4 text-violet-2">Ready when you are</div>
            <h2 className="font-display text-5xl font-bold leading-[0.9] tracking-tighter sm:text-8xl">
              Pick a year.
              <br />
              <span className="text-gradient">Go.</span>
            </h2>
            <div className="mt-10 flex flex-wrap justify-center gap-3">
              <Link to="/machine" className="btn btn-primary">
                Initiate time travel <ArrowUpRight size={14} />
              </Link>
              <Link to="/compare" className="btn btn-ghost">
                Compare eras
              </Link>
            </div>
          </div>
        </motion.div>
      </section>
    </>
  );
}
