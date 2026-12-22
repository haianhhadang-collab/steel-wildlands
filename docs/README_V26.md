# V26.0 — Scenic Detail & Routing
Based on V25. Physical world generation, save format and device profiles unchanged.
- Cached climate-specific ground details and architectural roof materials; cached soft car shadows.
- AI repaths when behavior changes or a nearby supply target changes; clears stale path when switching to attack.
- Visible tile bounds use ceiling division (current 360-unit tiles divide both world dimensions exactly); prefetch avoids a saturated visible tile cache. Small bounded fallback cache expanded to 16 phone / 24 others.
- Updated version and PWA cache list.

Verification: 21 JS syntax checks; 64 deterministic maps, 6912 border points, 1024 safe spawn samples, 288 bridge samples, 64 routes, 16 legacy comparisons. Chromium inline harness: all 8 stages, 1200 simulation steps at stage 8 (test-only boosted HP), four diagonal touch-and-fire combinations, 24 layout combinations, 12 profile-quality combinations, adaptive recovery, 7 AI resupply/hearing cases, 3 cover sprite density cases, last-column prewarm/render and supply route change. 27 PWA paths exist. No JS page exceptions in successful tests. Real hardware FPS, controller, Netlify deployment, and offline service worker behavior not verified. Canvas 2D pseudo-3D; visual parity with Velocity Warfare not established.
