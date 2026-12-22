# STEEL WILDLANDS V99.0 — Passable Undergrowth & Shallow Puddles
Deploy ZIP contents at Netlify root.

## Changes from V98
- Terrain revision 17: small non-mature tree objects (art radius <=25) become low shrubs, with no rigid collision footprint. Excluded from continuous collision, projectile obstruction, blast shielding, minimap tree markers, and foreground occlusion. Large trees, rocks, houses and deep water retain previous behavior. AI and player share the same navigation rules.
- Seeded shallow puddles (diameter 6–9.2 world units, about one-third of the standard car's visual body length) placed on safe land. Separate from deep water; no change to velocity, HP, shooting or AI. Quantity varies by biome and seed.
- Cached low shrub art with leaf clusters, ground shadow and no tall trunk; shallow puddle art with dark wet rim and reflected light; matching fallback tiles. Cosmetic local leaf and splash particles on moving vehicle contact, rate-limited and disabled on low graphics; no permanent shrub destruction.
- No campaign saves. Fresh campaign stage 1; sheltered random off-road spawn; 140% player HP; 12 cosmetic weather states; retained controls and resupply AI.

## Verification
- 34 JS syntax checks, 36 local HTML references, 48 service-worker precache paths. 16 inherited test scripts passed; 8 seeded map simulations of 120 updates each completed in play, with 12–40 enemies. Dedicated tests on Green Valley seed 60071: 300 shrubs, 230 puddles, 10 shrub crossings and 10 puddle crossings with heavy vehicle; actual move loop confirmed unchanged HP and equal off-road speed in two tested crossings, leaf/splash FX triggered, large tree cores still block, deep lake remains hazardous.
- Chromium inline DOM/Canvas with mocked storage/RAF: battle start, movement/fire, 140 HP, pause/abort, fresh campaign restart, no page errors. Nontransparent pixel tests for shrub, puddle, leaf and splash graphics, plus prior tyre, shoreline, supply and impact graphics.
- Not tested: physical-device FPS/Bluetooth, long battle stability, live Netlify deployment and offline service worker lifecycle. Puddle depth is an explicit terrain classification, not a physical fluid simulation; no persistent flattened shrubs.
