# STEEL WILDLANDS V161.0 — Route Anchor & Mobility Regression

Based on V160.0. Search/supply/attack route change detection now compares the destination against the last actually planned route goal, rather than the previous sensor sample. This prevents cumulative small destination changes from leaving a stale route. Acoustic goal updates likewise invalidate an outdated planned route even if the latest estimated destination differs only slightly from the previous estimate. Preserve the 12-unit search/supply and 95-unit other thresholds, with numerical tolerance. Version and cache updated. Physical geometry, speed, artwork, input, cover, and hearing range unchanged.

## Verification performed
- Direct V160/V161 comparison: four types × eight directions. V160 retained stale paths in 32/32 incremental goal drift cases; V161 replanned in 32/32. V161 retained route for small cumulative changes in 32/32. Acoustic stale-route invalidation: V160 retained old paths in 32/32; V161 reset all 32.
- 16 worlds (8 themes, seeds 3093377211 + 419431*k + 19031*l, k=0..1, l=0..7), 12-unit sample grid, physical player drive radius 9.15. All 1,241,673 sampled safe positions connected per world. 78,835 road, 10,564 trail and 2,826 bridge offset segments checked, zero blocked (boundary hazards excluded).
- Movement: 1,950 road segments, 80 obstacle contacts/pivots/reversals each, 66 close obstacle pairs surveyed, 12 passable gaps traversed in both directions (24 drives), 64 shoreline stop/hold/pivot/reverse and fast-water-loss scenarios each; no failures.
- Hearing: 32 cases each for concealed shots, rocket range, out-of-range silence, priority, repeat fire, stationary silence, safe goals, stale memory, no live tracking, actual and rejected shots. Eight map/tree scenarios all heard, moved closer and stayed on safe terrain; 7/8 acquired visual contact within six simulated seconds.
- Cover/speed: 2,304 shots, 1,152 blast-cover, 240 open shots and 408 speed cases, no failures.
- Chromium: startup and 120 simulation ticks at 1366x768, 1280x800, 390x844, no page errors. Node syntax checks for all JS. Local inline script tests, not deployed HTTP/service worker. Locator and corner regression tests run separately.
- Limits: sampled terrain and short movement scenarios do not prove every randomly generated map or long traffic jam is safe. No physical-device/gamepad or live Netlify tests.
