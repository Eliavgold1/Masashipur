# Voyage Log 2.0 review

This branch preserves the original `voyage-log-v1` storage key, static GitHub Pages deployment, captain, equipment, schedules, nutrition, goals, weekend activities and clay artwork. There is no production deployment workflow in this change.

## Product rules

- The Captain's Deck reads the current week, independent of a historical date selected in Tasks. It displays the actual eight boss categories and unrounded underlying HP. The map and detailed journal retain the selected date.
- Crew recruitment unlocks from recorded achievements. Unlocks and recruitment remain available after undoing an achievement; selection is free. One friendship day may be earned across the entire crew per calendar day with actual progress. Crew abilities are guidance and shortcuts, never XP, nutrition or hull multipliers.
- Gold is a spendable balance with a retained shortfall after undo. Existing purchases remain owned. New earned gold first covers the shortfall, preventing repeated undo/redo from minting spendable currency.
- Replanning keeps completed steps and genuinely earned milestone bonuses. A partial milestone retained as history is ineligible for a completion bonus.
- Imports are prepared and validated before committing state. A malformed local save remains untouched and can be exported for recovery.
- Gemini is opt-in. No request occurs without a key and consent. Food uses the built-in parser without consent. Requests expire after 20 seconds; navigation, reset, import, settings changes and rollover invalidate pending requests. Crew advice shares aggregate weekly counts, not journal text. Keys are excluded from exports, but a user-saved key is readable by scripts on the same browser origin.

## Preview and release

Run `npm ci`, `npm test`, and `npm run test:e2e`. Run `npm run preview` to review at `http://localhost:4173/voyage-log/`, matching the GitHub Pages subpath. The PR workflow runs tests and uploads a static preview ZIP for downloading and local serving; it does not update Pages. Merge and production publication require the owner's final approval.

Automated Chromium desktop/mobile emulation does not replace physical iOS/Android testing. Gemini responses are tested with controlled stubs; no live credential or personal data is required by tests. See the PR for final recorded results and unresolved limitations.
