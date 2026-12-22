# IRON DOMINION V11.0 – Tactical Cover & Stable Display

## Changes
- All eight vehicle types, player and enemies, render at 70% of previous linear dimensions. Collision radius, projectile hit radius and muzzle positions adjusted. Movement speed, armor, ammunition and stage counts unchanged. Mine placement offset preserved to avoid automatic self-trigger while stationary.
- Supply crates show four distinct hand-drawn Canvas pictograms (bullets, rocket, mine, repair cross) with colored borders. Large map uses matching icons. All assets local.
- New routeVersion 5 maps add large rocks, trees or buildings in seeded natural clusters; they are solid, stop line of sight and direct shots, and can attenuate splash. Nearby foreground cover is composited over vehicles when appropriate. Older saves retain their prior geometry (routeVersion 1–4). Start a fresh battle for new cover.
- Minimap and large map show a high-contrast directional player marker; large map adds a localized You are here label and legend. Large map canvas adjusts to viewport.
- Canvas resizes only when backing dimensions change and redraws synchronously; automatic quality reduction is hysteretic, and does not oscillate upward during combat. Tile draws are pixel-aligned. Removed white hit flash on the vehicle. This addresses code-level flicker risks; actual device verification remains necessary.
- Same 4320 x 3600 world, 8 stages, single player, bilingual interface, no remote assets. Service worker cache bumped.

## Verified in development
- Node syntax: 13 JS files; 64 newly generated worlds, 3,822 added solid cover objects (45–82 per sampled world), 288 bridge checks; 128 legacy seed/version comparisons.
- Chromium inline harness with simulated localStorage: 8 stages, 64 generated worlds, 512 sampled safe positions, 1200 simulation steps at 40 enemies (test player HP temporarily raised), weapons, input, save/load, victory/defeat, language, phone viewport, no page errors.
- Targeted checks: vehicle scale 0.7, direct-shot cover and splash attenuation, six resolution settings with immediate nonblank canvas and unchanged resolution not reset, map label. No page errors.
- Not verified: actual device display flicker, FPS/thermal, actual gamepad, HTTP/Netlify deployment and service-worker offline behavior. The supplies screenshot deliberately arranges four types for inspection; it is not normal randomized placement.
