# STEEL WILDLANDS V76.0 — Continuous Combat & Visual Refinement

Built from V75.0. Single-player; all eight battlefields, vehicle statistics, difficulty balance, saved-game schema, custom controls and independent desktop/tablet/phone profiles retained.

- Projectiles use continuous first-contact geometry against circular physical obstacle shapes (spatial grid), rectangular world limits and piecewise-linear solid natural borders. Tangent contact counts as a hit. Water remains non-solid for bullets. First wall wins ties with vehicle contacts. The old sample-based path remains only as a fallback for custom/mock worlds without the new trace method.
- AI ready-to-fire checks use the new exact obstacle trace in addition to existing perception and ally checks; no omniscient detection or damage/stat changes.
- Digital directional input has priority over analog in all three controller modes; opposing directions cancel instead of unexpectedly handing control back to the stick. Custom bindings, pause/resume and disconnect safety remain intact.
- Baked vehicle sprites have extra wheel tread highlights and small metallic fittings; riverbank rocks have subtle highlights. Bank rendering skips rivers outside the tile's conservative possible extent. No new dynamic particles or reduction in desktop/tablet rendering quality.
- Versioned assets and service-worker cache synchronized to V76.0. Same Netlify root and localStorage keys.

## Validation performed
- Syntax checked all 34 JS files; loaded 33 page modules in Node VM with mocked DOM and Canvas.
- 90 update/draw steps across 8 battlefields (12–40 enemies); existing save/controller, collision/AI, analog, route, Start mapping, trail and projectile regression suites passed.
- 11 new exact geometry tests; 1,280 generated segments across eight fixed-seed maps compared against 81 sampled points each; no discrepancies detected (not a formal proof for arbitrary input).
- Three additional controller input cases; new baked chassis drawing exercised for all eight vehicle types.
- 180 update steps per map with forward movement and gun input: initial run failed saved-state assertion at map 3 without diagnostic state; repeat run explicitly checked play state and saved current battle on all eight maps, passed. The original failure was not reproduced or conclusively diagnosed.
- HTML/service-worker resource references and ZIP integrity verified. Real Chromium smoke test timed out; actual pixels, FPS, Bluetooth, offline service-worker runtime and Netlify deployment remain unverified. No extended full-length battle test.
