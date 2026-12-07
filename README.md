# Voyage Log

> Personal edition, Seinfeld theme: Hebrew text, emoji art (Twemoji, CC-BY 4.0). See THIRD_PARTY_NOTICES.md.

![Voyage Log](assets/thumbnail.jpg)

A personal, game-style daily dashboard: a weekly sea voyage where finished quests move your boat, a routine and schedule engine, a nutrition log, workout plans, weekend activity planning with the kids, weekly boss fights and unlockable gear.

It is a static app with no production build step and no server. Voyage Log 3.4 introduces the new captain, frame-based reactions, and the premium Captain’s Deck. Lantern-like action buttons identify actions, and the available battle move appears below the weekly boss. The app retains its shared clay lighting and maritime palette. It connects the Captain's Deck, the weekly learning card, the inspiration library, and the weekly battle to a persistent world map. Crew reactions show which actions advanced the next island, and the map shows what remains to discover its treasure. Original saves use the same browser storage key.

## Install on a phone

Open the site, then *Add to Home Screen* (iOS Safari: Share menu; Android Chrome: install prompt or menu). It runs full-screen and works offline: a service worker (`sw.js`) caches the app and its art. Bump `REVISION` in `sw.js` and the matching `?v=` script and stylesheet URLs in `index.html` so installed phones load the whole release together.

## Run it

- **GitHub Pages:** Settings → Pages → Source: *Deploy from a branch* → `main` / `(root)`.
- **Locally:** `npm ci`, then `npm run preview`, and open `http://localhost:4173/voyage-log/`.
- **Tests:** `npm test` and `npm run test:e2e`. Local browser tests use installed Microsoft Edge; CI installs Chromium.
- **Review:** pull requests run regression and browser tests and provide a downloadable static preview artifact. They do not publish GitHub Pages. See [review notes](docs/REVIEW.md).

## Personal edition changes

- The Arabic practice, news feed and tutor were removed. The daily learning mission now opens a weekly self-improvement and time-management card. It rotates through a built-in library offline. With a Gemini key it can fetch a fresh, search-grounded lesson once a week and shows its sources.
- Short no-equipment workouts (10 to 15 minutes) can replace the day's plan with one tap.
- Steps and walks are entered by hand in the kitchen screen (a web app cannot read phone step counts). They are saved per day on the phone and summed per week.
- Food is still typed in free text and estimated by Gemini (or the built-in table without a key).

## Gemini recommendations

Workout plans and weekend ideas work out of the box from a built-in library. To get fresh ones from Google Gemini:

1. Create an API key at Google AI Studio.
2. Open **Settings** in the header, paste the key, read and enable the sharing checkbox, and save.

The key is stored only in that browser's `localStorage`, without encryption. It is never written into this repository and is not included in backups. The browser sends it straight to `generativelanguage.googleapis.com`. The app works without a key. Requests require consent, time out after 20 seconds, and are cancelled when their day or data context changes. Crew advice shares only the character and aggregate weekly progress; food/planning requests share the input described in Settings.

## Your data

Progress is saved in the browser on the device you use. Use **Export backup** / **Import backup** in Settings to move it between devices or keep a copy. Personal details (kids, area) are entered in Settings, not in the code, so the repository stays free of personal data.

## Art

The clay art and animations were generated with Google Gemini and processed for the web (green screen removed, looped, compressed). Videos ship as MP4 with a WebM fallback.

The original art remains intact. Eight new crew cutouts use real transparency and are based on the supplied concept references. **The One Piece crew names and likenesses are third-party IP, not an original character license.** See [rights and provenance](THIRD_PARTY_NOTICES.md) before public or commercial release.
