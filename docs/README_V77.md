# STEEL WILDLANDS V77.0 — Save Integrity & Runtime Refinement

Built from V76.0. Single-player; all eight maps, vehicle statistics, difficulty, custom controls, save schema and independent device profiles retained.

- Validate battle snapshot before replacing the existing localStorage save. Invalid snapshots and write failures leave the last successful save intact (subject to browser storage behavior); expose differentiated status in pause menu and retry automatic saves after five seconds rather than fifteen when a failure occurs. Training mode skips automatic saves. Victory/defeat still clears campaign save as designed.
- Repeated failed route requests for an unchanged target respect the existing route timer; target changes, timer expiry and stuck recovery still allow replanning.
- Do not prefetch terrain when almost stationary. Paused frames no longer contaminate the active FPS average. Independent graphics profiles unchanged.
- Baked bumper recesses and protective side fittings for the vehicle artwork, no extra per-frame draw calls.
- Update HTML, UI and service-worker cache version to 77.0; retain Netlify layout and existing localStorage keys.

## Validation performed
- Node syntax check of all 34 JavaScript files; load 33 page modules in mocked DOM/Canvas.
- Nine new persistence tests (initial save, invalid snapshot, preserved old save, quota error, retry, pause status and defeat); five failed-route tests; stationary/moving prefetch tests; mocked drawing calls for all eight vehicle types.
- Prior regression suites for collisions, AI, analog, control remapping, exact projectile geometry, terrain and vehicle rendering passed. Geometry tested on 1,280 segments across eight generated maps.
- Randomized 180-step combat test reached defeat on map 5 (index 4), which is a legitimate state that clears the save; the test had incorrectly assumed survival. This does not conclusively explain the initial V76 failure. A revised full-map run including save/reload exceeded the execution time limit and is not counted as passed.
- No physical device or browser rendering, actual FPS, Bluetooth, offline service-worker runtime or Netlify deployment verified.
