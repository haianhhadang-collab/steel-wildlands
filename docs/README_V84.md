# STEEL WILDLANDS V84.0 — Route Progress & Visual Refinement

Deploy ZIP contents to the Netlify site root. Existing V83 controls, maps, weapons, difficulty and save schema remain compatible.

## Changes
- AI supply progress now measures remaining distance along the active route as well as straight-line distance. A path belonging to another target does not count. This reduces erroneous supply changes during long detours while retaining the eight-second stall detection and 12-second retry penalty. An empty crate is considered a valid waiting point only when pickup line of sight is clear. AI brakes when within 22 units of an accessible depleted crate.
- V81–83 resupply rules retained: fight until both ranged weapons are empty, resume combat after partial refill under observed pursuit, otherwise refill both to capacity. Critical health threshold remains 15%; existing recovery thresholds retained.
- Cached chassis sprites feature front quarter-panel reinforcement and highlights; static road wear includes small edge chips with light and shadow. No new moving particles, colliders or rendering profiles.
- HUD, menu, asset query strings and service-worker cache advanced to V84.0.

## Verification
- All 34 JS files checked for syntax. 33 scripts loaded in test harness.
- V83 policy, pickup, edge, progress, analog, persistence, specific and geometry regression scripts passed; five new route-monitor scenarios passed.
- All eight seeded stage simulations passed 120 updates each, with 12–40 enemies; finite state, save and resume verified.
- Chromium Canvas created 24 chassis sprites and 8 headlight patterns. Inline DOM/Canvas smoke test for stage 1: 30 updates, movement, firing, saving, screenshot; zero page errors.
- All local HTML references and 48 precache paths checked; ZIP integrity verified.

## Limitations
Simulation runs are short (2 simulated seconds per stage); Chromium uses inline scripts, stub storage and disabled animation-frame scheduling, not a deployed site. FPS, Bluetooth, offline service worker, long sessions and actual devices have not been verified. Route progress and pursuit remain heuristics. Graphics changes are incremental, not a renderer replacement.
