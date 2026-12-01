# Voyage Log

![Voyage Log](assets/thumbnail.jpg)

A personal, game-style daily dashboard: a weekly sea voyage where finished quests move your boat, a routine and schedule engine, a nutrition log, workout plans, weekend activity planning with the kids, weekly boss fights and unlockable gear.

It is a single static page (`index.html`) with no build step and no server.

## Install on a phone

Open the site, then *Add to Home Screen* (iOS Safari: Share menu; Android Chrome: install prompt or menu). It runs full-screen and works offline: a service worker (`sw.js`) caches the app and its art. Bump `VERSION` in `sw.js` on each release so phones pick up the update.

## Run it

- **GitHub Pages:** Settings → Pages → Source: *Deploy from a branch* → `main` / `(root)`.
- **Locally:** open `index.html` in a browser.

## Gemini recommendations

Workout plans and weekend ideas work out of the box from a built-in library. To get fresh ones from Google Gemini:

1. Create an API key at Google AI Studio.
2. Open the app → **Settings and backup** (bottom of the page) → paste the key → **Save settings**.

The key is stored only in that browser's `localStorage`. It is never written into this repository and is not included in backups. The browser sends it straight to `generativelanguage.googleapis.com`.

## Your data

Progress is saved in the browser on the device you use. Use **Export backup** / **Import backup** in Settings to move it between devices or keep a copy. Personal details (partner name, kids, area) are entered in Settings, not in the code, so the repository stays free of personal data.

## Art

The clay art and animations were generated with Google Gemini and processed for the web (green screen removed, looped, compressed). Videos ship as MP4 with a WebM fallback.
