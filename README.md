# Internet Time Machine

> Travel through the history of the internet.

Enter any website, pick a year from 1996 to 2026, and browse the real archived page from the
[Internet Archive Wayback Machine](https://web.archive.org/). Every date, capture count and page
comes from the Archive. Nothing is simulated.

## Run locally

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # typecheck + production build to dist/
npm run preview    # serve the production build (with the same API proxy)
```

Requires Node 20+.

## How the data works

| App path         | Upstream                                       | Used for                                   |
| ---------------- | ---------------------------------------------- | ------------------------------------------ |
| `/api/sparkline` | `https://web.archive.org/__wb/sparkline`       | Captures per month/year (timeline bars)    |
| `/api/cdx`       | `https://web.archive.org/cdx/search/cdx`       | One capture per day for a year; fallback year index |
| `/api/available` | `https://archive.org/wayback/available`        | Closest capture to a date (compare, showcase) |

The CDX and sparkline endpoints send no CORS headers, so the browser always calls same-origin
`/api/*` paths. In development, Vite proxies them (`vite.config.ts`). In production, `vercel.json`
rewrites them. You don't need a backend server or any API keys.

Requests go out with `referrerPolicy: no-referrer`, because the Archive rejects proxied requests that
carry a foreign `Referer` (HTTP 498). Responses are cached in memory and `sessionStorage` for 1 hour.
Requests time out after 20 seconds and retry once on 5xx errors.

Archived pages are framed with the `if_` playback modifier, which hides the Wayback toolbar, inside a
sandboxed iframe. The sandbox leaves out `allow-top-navigation`, so old frame-busting scripts can't
hijack the app.

## Deploy to Vercel

1. Push this folder to a GitHub repository.
2. In Vercel, choose **Add New → Project** and import the repository. Vercel detects the framework as **Vite**.
3. Keep the defaults: build command `npm run build`, output directory `dist`. You don't need any environment variables.
4. Click **Deploy**.

Or use the CLI: `npm i -g vercel && vercel --prod`.

`vercel.json` already contains the `/api/*` rewrites, the SPA fallback for client routes such as
`/machine` and `/view`, and edge caching headers for API responses.

## Limitations

- **Some archived pages render imperfectly.** Captures may be missing images, CSS or scripts, and some pages
  redirect or refuse to render inside an iframe. Every viewer has an **Open archived site in new tab** fallback.
- **Links inside the iframe** navigate within the archive, but the app can't read the iframe's URL or its
  history, because it is cross-origin. The viewer's Back and Forward buttons step through the snapshots you
  have opened in this session.
- **"Today" in Compare** is the most recent Wayback capture. Most live sites block being embedded in an
  iframe. A "Visit live site" link opens the real site.
- **The sparkline endpoint** is the one the Wayback calendar uses. It isn't part of the documented API. If it
  fails, the app falls back to the documented CDX API, which is slower for very large sites.
- **The Internet Archive can be slow or rate-limit requests** during heavy load. The app shows timeout and
  retry states instead of failing silently.
- Favorites and history are stored in `localStorage`, so they stay on one browser and one device.
