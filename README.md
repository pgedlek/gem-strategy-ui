# GEM Strategy · Web UI

A small React dashboard for the [GEM backend](https://github.com/pgedlek/gem-strategy) — strategy switcher, current signal
card, and a 12-month momentum chart. Talks to the FastAPI backend directly over REST (no
backend-for-frontend layer).

## Stack

- [Vite](https://vite.dev/) + React + TypeScript
- [Tailwind CSS v4](https://tailwindcss.com/) (via `@tailwindcss/vite`, no separate config file)
- [Recharts](https://recharts.org/) for the momentum chart

## Setup

```bash
npm install
cp .env.example .env.local   # optional — defaults to http://localhost:8000
```

## Running

Start the backend first (from `backend`, see its README):

```bash
python server.py
```

Then, from this directory:

```bash
npm run dev
```

Open the printed local URL (default `http://localhost:5173`). The backend's CORS is already
open to all origins, so no proxy config is needed.

## Build

```bash
npm run build     # tsc -b && vite build, output in dist/
npm run preview   # serve the production build locally
```

## Deployment (GitHub Pages, free)

`.github/workflows/deploy.yml` builds and publishes `dist/` on every push to `master`. One-time
setup:

1. Push this repo to GitHub.
2. In the repo's **Settings → Pages**, set **Source** to **GitHub Actions**.
3. Push to `master` (or run the workflow manually from the Actions tab). The site goes live at
   `https://pgedlek.github.io/<this-repo-name>/`.

The production build reads `VITE_API_BASE_URL` from the committed `.env.production`, pointed at
the Render-hosted backend (`https://gem-strategy-api.onrender.com` by default — see the
backend's own README for its deploy steps). If you deploy the backend under a different Render
service name, update `.env.production` to match before building.

`vite.config.ts` sets `base: './'` (relative asset paths) specifically so the build works under
GitHub Pages' `/<repo>/` subpath, whatever the repo ends up being named.

## Notes

- `VITE_API_BASE_URL` (see `.env.example`) points the app at a non-default backend URL.
- The signal, momentum chart and 1Y performance load first, each with its own spinner. The full
  price history then loads in the background, and every period is cut from those two downloads
  (`src/periods.ts`), so changing period doesn't trigger a request.
- Responses are reused for 15 minutes per strategy, so switching Classic ↔ Aggressive only
  fetches a strategy you haven't viewed recently.
- The last signal, momentum and 1Y responses are also saved in `localStorage`, so a return visit
  shows them (with their date) while fresh data loads. If a response type changes shape, bump the
  version in `src/savedResponses.ts`.
- Colors are assigned by ETF *role* (domestic equity / intl equity / risk-free / safe haven),
  not by literal ticker, so AGG/BIL keep the same color across both strategies while the equity
  legs' colors carry over as SPY↔QQQ and ACWX↔EEM swap in and out. See `src/theme.ts`.
