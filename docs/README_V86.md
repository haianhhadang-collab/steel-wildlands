# STEEL WILDLANDS V86.0 — Map Polish & Controls

Deploy ZIP contents to Netlify site root. Existing V84 controls, maps, weapons, difficulty, graphics and save schema retained.

## Changes
- Fixed the resupply progress monitor when an active route is replaced. Its route-distance baseline is rebased on path replacement, without resetting the eight-second stall timer. This prevents a shorter newly calculated route from being counted as physical movement, and allows real progress on a longer detour to count. Straight-line progress and existing retry penalties remain unchanged.
- Kept V81–84 resupply policy, 15% critical health threshold, full safe ranged resupply and partial refill response under observed pursuit. No new graphics assets or device profile changes; review-focused release.
- Updated HUD, menu, script query strings and service-worker cache to V86.0.

## Verification performed on V86
- Syntax checked 34 JavaScript files; 33 scripts loaded by Node harness.
- All nine targeted regression scripts passed (policy, pickup, edge, new, analog, specific, regression, exact, route); route suite includes three new replan scenarios and five existing tests.
- Eight seeded maps completed 120 updates each and save/resume succeeded. Additional runs of up to 600 updates on eight maps: six still in play and saved/resumed; two ended in player defeat with save cleared as intended. Finite positions and HP checked.
- Chromium inline DOM/Canvas: stage 1 started, 30 fixed updates, driving/firing and save verified; no page errors. Screenshot inspected and HUD V86.0 confirmed. Canvas generated 24 chassis sprites and 8 headlamp patterns.
- HTML and service-worker local references verified; manifest icons and ZIP integrity checked.

## Limits
Simulated combat lasts at most ten seconds per map, not a long-session stress test. Browser smoke test uses inline scripts, simulated storage and manual ticks; actual Netlify deployment, offline service worker, real Bluetooth and device FPS are unverified. Replanning and pursuit detection remain heuristics. No new graphics changes in this audit release.
