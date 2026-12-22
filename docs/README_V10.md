# IRON DOMINION V10.0 — Living Rivers & Woodland

- New terrain schema 4: deterministic variable-width rivers; previous schemas 1–3 retain original geometry, objects, navigation and weather. Bridge and road generation reserve the maximum river width conservatively. Water collision, full-quality and fallback rendering, map, shoreline vegetation, ripples and rapids use the shared width function.
- Add optional curving lakeside trails where a safe arc and two road connections are found. Maximum two such routes per map within the existing total of ten trails. Each segment is checked for vehicle clearance; routes use the existing trail index/speed mechanic. Not every map contains a suitable lakeside road.
- More forest clusters and tree placement attempts on forest/snow maps, cached fern and leaf details; no new animated entities or physics objects for decorative foliage.
- Same 4320 × 3600 world size, 8 stages, 12–40 opponents, one player, finite ammunition, bilingual interface and surrender flag. Uses Canvas 2D with faux depth, not true 3D.
- Service worker cache updated to include art10.js. No external runtime assets.

## Verification in development environment
- Node.js: 128 maps, 144 rivers, 20,082 sampled bank checks, 576 bridge crossings with sampled clearance, 186 lakes, 96 legacy schema/seed comparisons (objects, lakes, rivers, navigation, weather). Minimum reachable nav cells: 3081.
- Chromium with inlined local source and simulated storage: 8 stages, 64 generated worlds and paths, 512 spawn samples; 1,200 simulation steps (20 simulation seconds) at stage 8 with temporary test HP increase; three weapons, input source isolation, save/load, win/loss, English menu and 412×915 mobile layout. No page errors.
- Additional Chromium trail test: 640 routes, 7,919 segments, 42 candidate lakeside routes across 64 worlds; legacy save schema check passed. No page errors.
- All 12 JavaScript files syntax-checked. HTTP localhost navigation blocked by environment administrator; real HTTP deployment, SW offline behavior, actual hardware FPS/thermal behavior and controller remain unverified.
- New terrain appears when starting a new battle; continuing a previous save retains the original terrain schema. Visual styling is still less elaborate than the Velocity Warfare reference and further work is needed on mountain/waterfall geometry, vehicle detail and overall road network layout.
