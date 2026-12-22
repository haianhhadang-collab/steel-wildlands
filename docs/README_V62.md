# STEEL WILDLANDS V62.0 — Audio Independence & Combat Review

- Separate audio-only random stream for effect pitch and ambient loop offsets; audio no longer consumes gameplay Math.random values.
- Projectile segment bounds are calculated once per shot, rather than once per vehicle. Collision rules unchanged.
- Cached palm crown shading and central crown detail enhanced in desert and island biomes.
- Zoom HUD updates disabled states and accessibility labels only when values change.
- All map geometry (route version 13), large trees, road curves, mines, vehicle colors, device graphics profiles, controller behavior and save schema preserved. Versioned HTML, menu/HUD and PWA cache advanced to V62.

## Verified
- Chromium: completed mine/vehicle suite (18), swept mine contact (11), seven invalid mine-save checks, blocked motion/pause, tactical checks (9, including 20,000 mine-contact comparisons); color menu and save restore; controller suite including eight analog directions, D-pad, remapping, disconnect, manual touch visibility, held controls, focus/resize release; fullscreen four viewports; audio suite (27 buffers, voice cap 20, mute/volume zero, resume, result sounds); weather equality 40 simulations on eight maps, 60 perception cases, five visual weather renders. Audio RNG isolation: five successful effects and zero calls to gameplay Math.random; combined harness used a non-monotonic synthetic clock, so complete audio regression was rerun separately and passed.
- Projectile impact: 20,000 randomized comparisons against V61, identical results (6477 vehicle hits, 636 wall hits).
- Full simulation: eight map starts, 90 ticks each, 600 ticks with 40 opponents (boosted player HP), four obstacle routes, ally coordination, save/restore, three device profiles, malformed saves, rocket-only combat. Initial render/prewarm suppressed in intermediate simulation/controller/audio stage starts, restored for rendering/profile checks.
- Junctions: 80 routes, 38,044 marking points and 36,727 segments, five supply fallback and four map-cache checks.
- 34 JS files syntax checked; HTML and precache paths checked; ZIP CRC checked. Browser tests use inline harness with synthetic controller, not physical devices. No live deployment, offline PWA, FPS or thermal verification.
