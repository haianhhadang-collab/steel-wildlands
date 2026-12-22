# STEEL WILDLANDS V98.0 — Continuous Contact & Shoreline Detail
Deploy the ZIP contents at the Netlify root.

## Changes from V97
- Vehicle movement now uses the existing continuous solid-footprint intersection query rather than relying exclusively on four-unit samples. Stops just short of the first solid contact; near-zero start contacts use the previous sampled fallback to permit separating movement. Water entry is refined by bisection when a sampled crossing is detected; water remains a sampled approximation. Collision radii, speed and damage balance unchanged.
- Tyre traces additionally reject continuous intersections with solid footprints. This is visual only.
- Added exposed tyre shoulder grooves and sidewall highlights to all eight cached vehicle designs. Added short, seeded wet shoreline accents along riverbanks, only inside water and away from roads/bridges and border terrain; tile-baked, not per-frame. Existing weather, scenery and combat effects retained.
- Terrain revision 16, no campaign saves, fresh campaign starts at stage 1, sheltered random off-road spawn, player 140% base HP, 12 cosmetic weather states, resupply AI and all existing controls unchanged. Settings still persist.

## Verification
- 34 JS syntax checks, 36 local HTML references and 48 precache paths verified.
- Eight dedicated swept-contact cases passed. Fifteen inherited regression scripts passed (including V96 geometry, V97 mines/ending effects, AI, weather and controls). Eight fixed-seed map simulations of 120 updates each completed in play, with 12–40 enemies.
- Chromium inline DOM/Canvas using mocked storage and RAF: spawn, drive/fire, HP, pause/abort, fresh campaign restart; no page errors. Pixel checks for all 8 new tyre variants, shoreline detail and no accents on simulated bridge, plus prior supply and impact graphics.
- Physical-device FPS, Bluetooth, long battles, production deployment and offline service-worker lifecycle not verified. Continuous collision uses approximate circular footprints, water remains sampled, and this is not a 3D physics simulation.
