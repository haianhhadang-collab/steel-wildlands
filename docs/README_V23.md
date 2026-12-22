# STEEL WILDLANDS V23.0 — Refined Terrain & Frame Pacing

Built directly from V22. Keeps all eight maps, geometry, vehicle size, game rules, save keys and the separate desktop/tablet/phone quality profiles. V22's 3.6M/4M/1.5M auto pixel budgets, 5M/5M/2.6M High budgets and tile detail are unchanged.

## Changes
- Cached vehicle hood contours, side highlights, bumper trim, radiator and armored vent details. No new per-frame model geometry.
- Seeded, world-aligned grass and soil/sand/snow detail baked into static terrain. Existing roads and water remain unobstructed.
- Temporary terrain tiles retain detailed silhouettes of large cover objects and buildings rather than displaying all of them as circles; no collision or AI geometry changes. This may increase the cost of a fallback tile's initial construction, so device benchmarking remains necessary.
- Quality adaptation now counts simulation work on animation callbacks between rendered frames, not just the callback that draws. Tile cache capacity respects the configured byte limit without a forced 30-tile minimum. No graphics-profile ceilings were lowered.
- Corrected outdated menu footer version and updated the service-worker cache version and offline asset list.

## Verification
- Node syntax check of all 18 JavaScript files.
- Node: 64 seeded maps, 6912 boundary points, 1024 safe spawn samples, 288 bridge samples, 64 paths and 16 legacy comparisons.
- Chromium inline harness: all eight stages, 1200 simulation steps at stage 8 (player HP temporarily boosted by the test only), 4 diagonal touch+fire combinations with independent release, radar toggle and large map independent, 24 layout combinations, no page exceptions.
- Three simulated device profiles x four graphics settings: 12 configurations; manual profile switching, automatic defaults, and sustained overload/recovery decision tests pass. Screenshots are Chromium simulated viewports, not physical device measurements.
- Physical device FPS/thermal, real gamepad, deployed Netlify and service-worker offline behavior not tested. Visual parity with Velocity Warfare not established. Improvements are incremental, not a new 3D engine.
