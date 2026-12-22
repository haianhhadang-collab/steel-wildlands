# IRON DOMINION V7.0 — Scenic Relief & Smooth Camera

- V7 builds on V6, using the same Canvas 2D engine, eight maps, 4320 x 3600 world, single-player campaign and save schema.
- Cached rock relief with layered cliff faces, snow caps and more canopy detail. Decorative seeded river rapids with bounded animated foam, away from bridges. These are visual enhancements, not new mountains or elevation physics.
- Time-based camera easing, clamped to map boundaries, snapping on large jumps and defeat.
- Shared supplies go to the nearest eligible living vehicle within pickup range (ties retain iteration order); full/unarmed vehicles do not consume inappropriate supplies.
- Updated UI version and offline cache manifest. All resources packaged locally.

## Verification
Chromium inline test with simulated storage: all 8 stages, 64 generated maps / 512 sampled safe points, 64 sample paths, 1200 fixed-step simulation ticks with 40 opponents (temporarily increased player health), gun/rocket/mine, independent input sources, save/resume, victory/defeat, English UI, mobile layout at 412 x 915. No page errors in this run. Additional test: 6 projectile cases, 3 supply selection cases, 65 sampled rapids across 64 seeds (water and bridge clearance), camera easing and snap, save reload and day/night render. JavaScript syntax checked for all 9 files.

Limitations: physical device FPS, thermal behavior, gamepad, offline service worker and deployed Netlify are not verified. Canvas 2D art is not true 3D; mountain scale and waterfall elevation physics not implemented. The test saves use simulated storage. V6 save schema is unchanged, not independently tested with a real historical user save.
