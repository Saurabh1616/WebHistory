import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

/**
 * The Wayback CDX + sparkline endpoints do not send CORS headers, so the app
 * always talks to same-origin `/api/*` paths. In dev, Vite proxies them; in
 * production, `vercel.json` rewrites them to the same upstream URLs.
 */
const archiveProxy = (target: string, path: string) => ({
  target,
  changeOrigin: true,
  secure: true,
  rewrite: (p: string) => p.replace(/^\/api\/[a-z]+/, path),
  headers: { 'User-Agent': 'InternetTimeMachine/1.0 (open-source viewer)' },
  // The Archive answers 498 when a localhost Referer is forwarded; strip browser context headers.
  configure: (proxy: { on: (ev: 'proxyReq', cb: (req: { removeHeader: (h: string) => void }) => void) => void }) => {
    proxy.on('proxyReq', (req) => {
      req.removeHeader('referer');
      req.removeHeader('origin');
      req.removeHeader('cookie');
    });
  },
});

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    proxy: {
      '/api/cdx': archiveProxy('https://web.archive.org', '/cdx/search/cdx'),
      '/api/sparkline': archiveProxy('https://web.archive.org', '/__wb/sparkline'),
      '/api/available': archiveProxy('https://archive.org', '/wayback/available'),
    },
  },
  preview: {
    proxy: {
      '/api/cdx': archiveProxy('https://web.archive.org', '/cdx/search/cdx'),
      '/api/sparkline': archiveProxy('https://web.archive.org', '/__wb/sparkline'),
      '/api/available': archiveProxy('https://archive.org', '/wayback/available'),
    },
  },
});
