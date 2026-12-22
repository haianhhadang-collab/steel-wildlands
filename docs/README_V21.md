# STEEL WILDLANDS V21.0 — Scenic Flow

## Changes
- Prioritize visible missing tiles nearest the player; mark visible tiles as recently used before baking. Cache up to 12 simplified fallback tiles (roughly 6 MB raw pixels), reuse them and remove them when detailed tiles are baked. No map geometry or physics changes.
- Add deterministic ground vegetation and flowers, desert/snow surface detail. Use the irregular boulder art for all rocks of radius >=18. Decorations are baked into terrain, not new physical objects.
- AI resupply scoring favors health when critically damaged and armed, while unarmed vehicles still seek usable ammunition. Do not select consumed supplies or unavailable weapon types.
- Avoid per-step cooldown array allocations and unnecessary square-root calculations for distant vehicle pairs. Clear remembered gamepad buttons with input reset.
- Preserve V20 controls, saved game keys, radar preference, and terrain route version. Service worker cache version bumped and new script included.

## Verification
- Node syntax checks: 16 JS files.
- Node map tests: 64 seeds across 8 stages, 6912 boundary samples, 1024 safe positions, 288 bridge points, 64 sample paths, 16 comparisons to legacy geometry.
- Chromium inline-code harness with simulated localStorage: 8 stages (12–40 enemies), 1200 simulation steps (player health temporarily increased in test only); 4 combinations of diagonal touch driving with gun and independent release; 6 screen sizes x 2 languages x 2 radar states; toggle/full map behavior and config migration.
- Targeted Chromium tests: resupply health/ammunition choice, fallback reuse, cache bound, fallback removal, input reset. No page exceptions in these runs.
- All 22 precache paths exist. Physical device FPS, real gamepad, PWA offline and Netlify deployment not verified. No claim of measured FPS improvement.
