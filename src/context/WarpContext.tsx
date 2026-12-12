import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';

interface Warp {
  warping: boolean;
  /** Hold warp on while a component is mounted; returns a release function. */
  hold: () => () => void;
  /** Warp for a fixed duration (e.g. a launch transition). */
  pulse: (ms: number) => void;
}

/** Global flag the background starfield reads to accelerate into warp. */
const Ctx = createContext<Warp>({ warping: false, hold: () => () => {}, pulse: () => {} });

export function WarpProvider({ children }: { children: ReactNode }) {
  const [holds, setHolds] = useState(0);
  const [pulses, setPulses] = useState(0);

  const hold = useCallback(() => {
    setHolds((h) => h + 1);
    let released = false;
    return () => {
      if (released) return;
      released = true;
      setHolds((h) => Math.max(0, h - 1));
    };
  }, []);

  const pulse = useCallback((ms: number) => {
    setPulses((p) => p + 1);
    window.setTimeout(() => setPulses((p) => Math.max(0, p - 1)), ms);
  }, []);

  const value = useMemo(() => ({ warping: holds + pulses > 0, hold, pulse }), [holds, pulses, hold, pulse]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export const useWarp = () => useContext(Ctx);
