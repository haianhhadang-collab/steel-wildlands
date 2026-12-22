# STEEL WILDLANDS V83.0 — Adaptive Navigation & Visual Detail

Deploy the ZIP contents at the Netlify site root. Uses the V82.0 save schema and existing controls, maps, difficulty, weapons, and separate device quality profiles.

## Changes
- An AI supply target that fails to make at least 24 world units of progress over eight seconds is temporarily deprioritized for 12 seconds. Waiting within pickup distance of a depleted crate is not considered a failure. If no alternative is available, retry the original target. This is a heuristic; long detours can also trigger a change. The transient monitor resets upon save/load and does not modify persistence.
- Fresh visible contact is evaluated when an enemy picks up supplies, preventing a stale pursuit decision until the next ordinary perception check. Existing ammo commitment and 15% critical-health rules are retained.
- Recessed rear-deck grilles and side armor detailing are baked into existing vehicle sprites. Static biome-specific vegetation and gravel are added to detailed terrain tiles, without additional moving particles or colliders.
- Menu, HUD and service-worker version markers aligned to V83.0 (including a stale V81 HUD label).

## Verification
- All 34 JS syntax checks; 33 scripts loaded in mocked DOM and actual Chromium DOM.
- V82 AI policy, pickup, edge, controller, collision/line-of-fire and persistence regression suites passed; six new supply progress tests passed.
- Eight seeded map simulations of 120 updates each, 12–40 enemies, finite state, save and resume passed.
- Chromium Canvas: 24 chassis sprites and eight headlamp patterns rendered. Actual DOM/Canvas stage 1 smoke test: 30 updates, drive/fire, draw and in-memory save; no page errors. This inline harness substitutes storage and disables the RAF scheduler, so it is not a deployed-browser or performance test.
- 36 HTML references and 48 precache paths checked; ZIP integrity checked.

Limitations: normal browser navigation is blocked by the test environment. Netlify deployment, offline service worker, real persistent storage in the Chromium harness, Bluetooth, long battles and FPS on actual devices remain unverified. Graphics changes are incremental, not a new renderer. AI pursuit and progress detection remain heuristic.
