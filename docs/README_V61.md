# STEEL WILDLANDS V61.0 — Refined Junctions & System Review

- Road markings are sampled at <=4 world-unit intervals to stop at cross-axis junctions with a 15-unit margin, retaining dash phase along the line. Redundant collinear samples are compressed. Road geometry, bridge geometry, trail collision, tree layout and road speed unchanged (route version 13).
- Large-map/radar background avoids painting legacy roads before repainting organic roads. LRU retains up to three raster sizes per world. Road and water material seeds no longer depend on which biome was opened first.
- Critically injured AI with no ranged ammunition may seek ready repair supplies if no usable ranged ammunition is available. Ammo retains priority. No change to mine, damage, weather, controller, vehicle models/colors or independent device quality settings.
- Updated menu, HUD, HTML asset versions and service worker cache to V61.

## Verification
- 80 road routes, eight seeded maps, 38,044 marking points and 36,727 segments: no intrusion detected at sample points (15-unit margin) and segment samples (12-unit margin). Five supply fallback cases and four LRU checks passed.
- Chromium targeted suites: 18 mine/vehicle checks, 11 swept-contact checks, seven malformed mine-save cases, blocked-motion/arming/pause, nine V59 tactical checks including 20,000 randomized contact comparisons. 24 color controls, color persistence and save restore passed. Native fullscreen in four viewport configurations passed.
- Separate full simulation harness: eight stages through menu, 90 ticks each, 600 ticks at 40 enemies (boosted player HP), four obstacle routes, ally coordination, save restore, three device profiles, seven malformed save cases, rocket-only combat. No page exceptions in completed harnesses. Render/prewarm suppressed for first eight stage starts and simulation, restored for device-profile tests.
- Concurrent pad, weather, audio and full test runs were interrupted by execution limit. Logs recorded successful controller assertions through resize release, 40 weather simulation comparisons and 60 perception checks, 27 audio samples/20 voice cap and mute checks. Their remaining end-of-suite assertions were not confirmed; full simulation was rerun separately successfully. No real-device FPS/thermal, physical Bluetooth, actual deployment or offline service worker verification.
