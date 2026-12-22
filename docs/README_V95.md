# STEEL WILDLANDS V95.0 — Fresh Campaign & Sheltered Mobility
Deploy ZIP contents at the Netlify root.

## Changes from V94
- Campaign progress and battle snapshots are no longer stored or restored. Old battle/progress keys are ignored and removed on startup when storage permits. Device settings and control mappings are still saved. Pause/resume is session-local; abort returns to menu. New campaign starts at stage 1; independent map selection and next stage within the active session remain available.
- Terrain revision 15: retain original placement spacing and artwork, but use a smaller circular contact footprint (tree 48%, rock 82%, building 94% of art radius). Collision, projectile trace and blast cover use the new footprint; the navigation grid uses 18-unit clearance rather than 20. This remains an approximation, not an exact polygon/vehicle-body simulation.
- Spawn from shuffled reachable off-road cells outside dirt trails, with substantial cover within 120 units of its physical boundary, line-of-sight blockage toward the nearest spawned enemy, and a checked 240-unit escape heading. Enemies begin at least 1200 units away. Retry terrain generation rather than accept an unchecked exposed start.
- Cached terrain receives ground-contact shadows, visible roots and stone fragments. Foreground tree overlay is locally translucent over the player only, preserving normal concealment for enemies. No extra dynamic particles or damage.
- Retain 140% player HP, AI policy, weather, controls, and 8 selectable maps.

## Verification
- 34 JavaScript files syntax checked; 12 applicable inherited Node suites passed. Old save-specific tests are excluded because the feature was intentionally removed.
- Final fixed-seed simulations: all 8 maps entered play with 12–40 opponents, verified off-road/off-trail spawn, nearest enemy occlusion and exit direction, ran 120 updates while driving and firing; all remained in play. An earlier snow-map test ended in water; the initial escape corridor was increased from 100 to 240 units and all maps retested successfully.
- Dedicated actual-world gap test: 10 positions formerly inside the nominal art-radius exclusion allowed heavy-vehicle movement, while the core still blocked vehicles and projectile trace.
- Chromium inline DOM/Canvas (mocked storage and animation scheduling): new start, driving/fire, pause, abort, fresh campaign at stage 1, 140 HP, menu without save/continue campaign, and no page errors. Inspected screenshot.
- HTML references and precache paths verified. No measured FPS on target devices, physical Bluetooth, production deployment, offline lifecycle or long gameplay test. Spawn checks do not guarantee cover from every enemy or safe driving indefinitely. Narrow gaps still depend on vehicle dimensions and approximate colliders.
