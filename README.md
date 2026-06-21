# Performance Lab — 30 Mins a Day

A single-page tracker for a 1–2 year journey from application engineer to high-performance
systems / GPU engineer. Roadmap, daily streak log, and curated resources per week.

Built with **Vite + React + Tailwind CSS**. No backend required.

## Run locally

```bash
npm install
npm run dev      # start dev server (http://localhost:5173)
npm run build    # production build into dist/
npm run preview  # preview the production build locally
```

## Deploy to Vercel

This is a standard Vite app, so Vercel detects everything automatically.

**Option A — Git (recommended):**

1. Push this folder to a GitHub repo (e.g. under a `performance-lab` org).
2. In Vercel, click **Add New → Project** and import the repo.
3. Vercel auto-fills:
   - Framework Preset: **Vite**
   - Build Command: `npm run build`
   - Output Directory: `dist`
4. Click **Deploy**. Every push to `main` redeploys automatically.

**Option B — CLI:**

```bash
npm i -g vercel
vercel          # follow prompts, accept the detected Vite settings
vercel --prod   # promote to production
```

## How your progress is saved (and never lost)

Your data lives in two layers:

1. **Automatic local save** — Week completion and daily log entries are written to the
   browser's `localStorage` on every change. This survives page reloads, redeploys, and
   closing the tab. (See `src/lib/storage.js`.)

2. **Manual backup / restore** — `localStorage` is tied to one browser on one device, so
   the footer has two controls:
   - **export backup** — downloads a `perfeng-backup-YYYY-MM-DD.json` file with all your
     progress and logs.
   - **import backup** — loads a previously exported file, restoring everything (use it on a
     new machine, a new browser, or after clearing browser data).

> Tip: export a backup every week or two and keep it in the repo / cloud drive. That way a
> wiped cache or a new laptop can never cost you your streak.

Because progress is per-browser, deploying to Vercel does **not** move your data to the new
URL automatically — export from the old location and import on the new one the first time.

## Project structure

```
index.html                 # Vite entry HTML
src/
  main.jsx                  # React bootstrap
  App.jsx                   # mounts the tracker
  index.css                 # Tailwind directives
  PerformanceEngineeringTracker.jsx  # all UI + roadmap data
  lib/storage.js            # localStorage load/save + backup helpers
tailwind.config.js
postcss.config.js
vite.config.js
```
