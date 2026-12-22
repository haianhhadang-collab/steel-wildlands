# V25.0 — Soft Light & Sculpted Terrain
Based on V24. No changes to map generation, gameplay rules or device profiles.
- Baked soft elliptical shadows on large boulders, broadleaf trees, pines and buildings; no per-frame blur filters.
- Reworked large boulders with irregular 14-sided silhouettes, shaded rock faces, grain, cracks and climate-specific details.
- Added small leaf veins and vehicle panel reflections to cached art.
- Avoid repeated HUD text/health bar DOM updates when the values are unchanged.
- Updated version labels and PWA cache list.

Verification: 20 JS syntax checks; 64 deterministic maps, 6912 border points, 1024 spawn samples, 288 bridge samples, 64 routes, 16 legacy map comparisons. Chromium inline harness: all 8 stages, 1200 simulation steps at stage 8 (test-only boosted HP), four diagonal touch-and-fire combinations, 24 layout combinations, radar toggle and independent full map, 12 profile-quality combinations and adaptive recovery. 26 PWA paths exist. No JS page exceptions in the regression runs. Physical-device performance, controller hardware, Netlify deployment and offline service worker behavior not verified. Art remains Canvas 2D pseudo-3D; visual parity with Velocity Warfare not established.
