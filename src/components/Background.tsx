import { useEffect, useRef } from 'react';
import { useWarp } from '../context/WarpContext';

/**
 * Fixed background stack: grid, starfield canvas (which accelerates into a
 * warp streak while the app is "travelling"), cursor glow, and film grain.
 */
export function Background() {
  const { warping } = useWarp();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const warpRef = useRef(warping);
  warpRef.current = warping;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let w = 0;
    let h = 0;
    let raf = 0;
    let speed = 0.6;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const count = window.innerWidth < 768 ? 90 : 180;
    type Star = { x: number; y: number; z: number; pz: number; hue: number };
    const stars: Star[] = [];

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const spawn = (s?: Star): Star => {
      const star = s ?? ({} as Star);
      star.x = (Math.random() - 0.5) * w * 2;
      star.y = (Math.random() - 0.5) * h * 2;
      star.z = Math.random() * w;
      star.pz = star.z;
      star.hue = Math.random() < 0.6 ? 198 : 238; // ice-cyan or electric indigo
      return star;
    };
    resize();
    for (let i = 0; i < count; i++) stars.push(spawn());

    const frame = () => {
      const target = warpRef.current ? 38 : 0.6;
      speed += (target - speed) * 0.05;
      ctx.fillStyle = warpRef.current ? 'rgba(6,8,17,0.35)' : 'rgba(6,8,17,1)';
      ctx.fillRect(0, 0, w, h);
      const cx = w / 2;
      const cy = h * 0.42;
      for (const s of stars) {
        s.pz = s.z;
        s.z -= speed;
        if (s.z < 1) {
          spawn(s);
          s.z = w;
          s.pz = s.z;
        }
        const sx = (s.x / s.z) * (w * 0.5) + cx;
        const sy = (s.y / s.z) * (w * 0.5) + cy;
        const px = (s.x / s.pz) * (w * 0.5) + cx;
        const py = (s.y / s.pz) * (w * 0.5) + cy;
        if (sx < -50 || sx > w + 50 || sy < -50 || sy > h + 50) continue;
        const depth = 1 - s.z / w;
        const alpha = Math.min(1, depth * 1.2) * (warpRef.current ? 0.9 : 0.55);
        ctx.strokeStyle =
          s.hue === 198 ? `hsla(198, 95%, ${82 + depth * 10}%, ${alpha})` : `hsla(238, 88%, ${64 + depth * 18}%, ${alpha})`;
        ctx.lineWidth = Math.max(0.4, depth * 2);
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(sx + 0.1, sy + 0.1);
        ctx.stroke();
      }
      raf = requestAnimationFrame(frame);
    };

    if (reduced) {
      ctx.fillStyle = '#060811';
      ctx.fillRect(0, 0, w, h);
    } else {
      raf = requestAnimationFrame(frame);
    }

    const onVis = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden && !reduced) raf = requestAnimationFrame(frame);
    };
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', onVis);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, []);

  // Cursor glow – written straight to CSS vars, no React re-renders.
  useEffect(() => {
    let raf = 0;
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        document.documentElement.style.setProperty('--mx', `${e.clientX}px`);
        document.documentElement.style.setProperty('--my', `${e.clientY}px`);
      });
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
      <canvas ref={canvasRef} className="absolute inset-0" />
      <div className="bg-grid absolute inset-0" />
      <div
        className="absolute -top-[30%] left-1/2 h-[80vh] w-[120vw] -translate-x-1/2 rounded-[100%] opacity-60 blur-3xl"
        style={{ background: 'radial-gradient(closest-side, rgba(99,102,241,.22), rgba(34,211,238,.08) 60%, transparent)' }}
      />
      <div
        className="absolute inset-0 hidden md:block"
        style={{ background: 'radial-gradient(500px circle at var(--mx) var(--my), rgba(56,189,248,0.08), transparent 60%)' }}
      />
      <div className="bg-noise absolute inset-0" />
    </div>
  );
}
