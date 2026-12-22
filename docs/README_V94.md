# STEEL WILDLANDS V94.0 — Contact & Night Lighting
Deploy contents at the Netlify root.

## Changes from V93
- Sweep each movement segment in steps of at most 4 world units; refine the first solid contact by six bisections when the previous position is clear. Preserve existing damage, cooldown and water-loss rules; reset tyre trace anchor on wall collision.
- Cosmetic contact sparks for damaging vehicle/wall and vehicle/vehicle collisions, bounded by the existing effect budget; no extra damage or simulation RNG.
- Dust originates only on soft dry ground; rain spray and dust do not originate in water or solid colliders. Keep weather cosmetic.
- Headlamp beams are clipped by a cached 19-ray visibility fan against the existing static solid geometry. No changes to AI sight or weapon behavior. Approximate clipping, not a full shadow renderer.
- Preserve 140% player health, AI resupply policy, maps/save geometry, controls and 12 weather states. Update active version and cache.

## Verification
- All 34 JS files syntax-checked; 14 inherited Node suites passed. All 8 maps passed 120 simulated updates, drive/fire/save/reload and mocked rendering; all remained in play.
- Chromium inline DOM/Canvas with mocked storage: 12 weather layers, wet surfaces, tracks, health migration, movement/fire/save, wheel zoom, abort and HUD. Zero page errors. Dedicated checks confirmed solid first contact, water crossing, dust surface exclusions and contact sparks. In a controlled wall-occlusion sample the region behind the wall changed from 1384 illuminated pixels to zero.
- No physical Bluetooth, target-device FPS, production Netlify, service-worker offline lifecycle or prolonged gameplay verified. Motion sampling and light clipping are approximations. No actual physics or combat realism simulation intended.
