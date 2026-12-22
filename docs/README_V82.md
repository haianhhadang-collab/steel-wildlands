# STEEL WILDLANDS V82.0 — AI Resupply Audit

Targeted bug-fix release based on V81.0. Unchanged graphics, map generation, weapon stats, health thresholds, control profiles and save format. Deploy the ZIP contents at the Netlify site root.

## Changes
- Commit to ammo refill at the instant an enemy expends its last ranged round, including a rocket. If a partial pickup occurs within the same simulation update, the safe-refill commitment remains; under pressure it ends on any positive ranged ammo, subject to the critical-health priority.
- When a crate is picked up by another vehicle, invalidate matching AI supply goals and routes and schedule a replacement decision. Other goals and refill commitment remain intact.
- When pressured, apply a soft cost penalty to crates closer to the last observed player position. No hidden player position is used in supply ranking; ready crates remain preferred. This is a heuristic, not guaranteed evasion.
- Version markers and service-worker cache updated to V82.0.

## Actual verification
- All 34 JavaScript files syntax-checked; all 33 page scripts loaded in a mocked DOM/Canvas.
- 26 AI policy cases, 9 update-loop pickup/save/load checks, and 8 new edge cases passed.
- All 8 seeded map runs (12–40 enemies) passed 120 update steps each with drive/fire, finite state, save/resume and mocked render.
- Controller defaults/touch guards, ally-line geometry, analog steering, approach/retreat, persistence failure/retry, path retry, prefetch and drawing-call regressions passed.
- 36 HTML references, 48 precache entries and ZIP integrity checked.

Limitations: map simulations cover two simulated seconds, not long autonomous battles. DOM/Canvas is mocked; actual rendering, FPS, Bluetooth, deployed Netlify and offline service-worker runtime were not tested. Pursuit detection remains heuristic, and inaccessible/contested crates may delay refill. No new graphical assets added.
