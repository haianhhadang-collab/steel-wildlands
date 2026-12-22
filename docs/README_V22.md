# STEEL WILDLANDS V22.0 — Device Adaptive Detail

- Separate laptop, tablet, and phone profiles (automatic detection or manual choice in Settings). Default FPS targets 60/60/30; the player can choose 30/45/60. Preserve gameplay and legacy save keys. Existing Auto graphics configs migrate to the new device-specific FPS default once.
- Auto pixel budgets 3.6M/4M/1.5M respectively; High 5M/5M/2.6M; native display DPR also caps resolution. Static terrain tile density rises from 1.25 to 1.5 on laptop/tablet Auto, 1.75 on High. Phone Auto retains V21's 1.25. Independent memory budgets; high resolution terrain does not get replaced when auto render scale adapts.
- Sustained overload requires three 4-second evaluation intervals; sustained headroom permits gradual recovery after nine intervals. Manual quality does not auto downscale. Adaptation uses measured frame cadence and CPU work, not a single expensive render. Device profile changes reset adaptation. Restrict detailed tile baking to one missing tile per frame and skip prefetch under load. These are design targets, not device benchmark results.
- Cached roof ridge, architectural trim and window frame improvements; consistent occlusion sprites. No geometry, gameplay, map size or enemy-count changes.

## Verification
- Node syntax: 17 JS files; 64 map seeds, 6912 boundary samples, 1024 safe spawn samples, 288 bridge samples, 64 paths and 16 legacy geometry comparisons.
- Chromium inline harness with simulated localStorage: eight stages, 1200 fixed update steps with temporarily increased player HP for stress testing, 4 diagonal touch+fire cases, 24 layout combinations, radar toggle and independent full map.
- Three emulated device profiles x four graphics modes: 12 configurations; profile selector, default FPS migration and sustained overload/recovery logic verified. Screenshots rendered in Chromium; no page exceptions in these tests.
- Physical device FPS, temperature, PWA offline, real gamepad and deployed Netlify behavior are not verified. No promise of measured FPS or visual parity with Velocity Warfare.
