# STEEL WILDLANDS V46.0 — Woodland Detail & System Polish

- Corrected the stale V44.0 version in the in-game HUD; menu and PWA asset revision now V46.0/460.
- Added directional menu navigation for nonstandard gamepads using configured buttons; respect custom directional mappings on standard controllers in gameplay.
- Save validation now rejects unsupported terrain-generation versions, out-of-range coordinates and excessively long AI paths. Existing supported terrain versions 1–10 and missing legacy version remain accepted. Save schema and terrain generation unchanged.
- Skip unnecessary supply searches when an enemy has adequate ammunition and health. Pickup selection excludes distant vehicles before computing distance; same recipient and tie behavior verified in 2,000 randomized cases.
- Added subtle leaf edge highlights and decorative fern clusters around mature trees, baked into cached art. No collision geometry or device profile changes.

## Verification
- Chromium with injected HTML/CSS/JS, synthetic gamepad snapshots and simulated localStorage: all 8 maps launched via menu; repeated via gamepad and audio suites; 12–40 enemies, safe starting separation >=1200; four obstacle routes, coordinated firing, rocket-only combat, 600 steps with temporarily increased player HP, valid save/reload and 7 existing + 10 new validation cases (4 supported version acceptance, 6 rejection).
- Eight analog directions, D-pad, three weapons with actual ammo consumption, raw/custom mappings, raw menu navigation, pause/resume, touch auto hide, disconnect, focus loss and held input protection. 27 audio buffers and 20 simultaneous effects cap verified. All 3 rendering profiles checked; no page errors in completed suites.
- Graphics preview captured from Chromium; no actual device FPS or thermal measurements, physical Bluetooth controller, live Netlify or offline service worker test. No real-device guarantees.
