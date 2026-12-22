# STEEL WILDLANDS V47.0 — Tactical Flow & Materials

- AI refreshes a stale pursuit route when the last planned destination differs by over 100 world units from the currently observed goal. Normal decision budget and line-of-sight rules remain unchanged.
- Empty-weapon clicks are limited to one per 0.28 simulated seconds. Actual ammunition, firing cadence and damage are unchanged.
- Projectile collision uses a conservative bounding box to exclude distant vehicles before exact collision math.
- HUD version V47.0 and deduplicated HUD text writes. Optional new save fields validated; existing save schema retained.
- Cached vehicle panel seams, vents, metallic barrel collars; mineral and moss patches on rocks, clipped to original shape. No change to geometry, tree count, textures budget or device profiles.

## Verification
- Chromium regression: eight maps launched in each of three suites; correct enemy counts and separation >=1200. Four obstacle routes reached within 10 world units, coordinated attack, rocket-only firing, 600 simulated steps (temporarily elevated player HP), save/reload, existing corrupt-save cases, three device profiles.
- Synthetic controller: eight directions, D-pad, actual ammo consumption for all three weapons, remapping, pause/resume, connection loss, input release and focus loss. Audio: 27 buffers, 20 effect cap, pause, mute. No page errors in completed suites.
- 20,000 randomized projectile comparisons against V46: all identical (6,298 vehicle hits, 1,176 wall hits); stale route refresh, dry-fire rate (4 attempts audible per simulated second), normal fire after resupply; 2,000 pickup recipient comparisons; 10 save validation cases.
- 33 JavaScript syntax checks, 47 PWA file paths, ZIP CRC check. No actual device FPS, temperature, physical gamepad or live Netlify/offline verification. Visual samples from Chromium, not real-device captures.
