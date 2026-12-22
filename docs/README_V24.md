# V24.0 — Natural Materials & Tactical Continuity
Based on the V23 ZIP. All map geometry, gameplay rules, controls, and independent V22 device profiles remain unchanged.

- Baked lake and river reflections, subtle water texture, masonry and roof details, and shaded leaf clusters. These are static tile details, not additional per-frame scene objects.
- Foreground cover sprites now use the selected terrain resolution and are drawn at their original world size. Separate cover-cache ceilings: 8 MiB desktop/tablet and 3 MiB phone (plus at most a single oversize entry); up to 24 sprites. Existing terrain cache budgets remain unchanged.
- Gunshot hearing no longer cancels an AI supply/cover route or distracts an empty-ammunition vehicle. Existing valid supply destination receives a modest preference; collected supplies remain invalid.
- Updated bilingual version labels, service-worker cache version and offline resource list.

Verification: 19 JavaScript syntax checks; 64 deterministic maps, 6912 border points, 1024 spawn samples, 288 bridge samples, 64 routes, 16 legacy comparisons; Chromium inline harness: all 8 stages, 1200 simulation steps on stage 8 with test-only boosted HP, 4 diagonal touch-and-fire combinations, 24 layout combinations, radar toggle and map independence, 12 device/quality combinations, adaptive quality recovery, 7 targeted AI checks and 3 foreground-sprite density checks. 25 service-worker paths exist. No JS page exceptions in these test runs. Physical-device performance, real gamepad, deployed Netlify and service-worker offline behavior not tested. Incremental Canvas 2D pseudo-3D art, not a full 3D engine or proven visual parity with Velocity Warfare.
