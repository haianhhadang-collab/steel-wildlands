# STEEL WILDLANDS V96.0 — Precision Navigation & Landscape Finish
Deploy ZIP contents at the Netlify root.

## Changes from V95
- Terrain revision 16 retains smaller physical footprints and verifies complete navigation-grid edges rather than midpoint only. Clear-line checks retain water/solid samples, then use exact circular-object/border tracing to catch grazing contacts. Short water-avoidance segments sample every 6 units. An existing overlapping clearance margin can still be escaped using sampled checks. AI cover positions use physical footprint rather than full artwork radius.
- Player canopy fade uses a round local clip and includes the forward canopy lip. Enemy concealment remains opaque; rendering only, not perception.
- Cached terrain adds parallel tire-polish, worn road shoulders, small grit, and biome-specific ground litter around trees and rocks. No new colliders or per-frame particles. Existing night lighting and 12 weather states unchanged.
- No campaign/battle persistence; settings persist. Maintain random sheltered off-road start, 8 maps, player 140% HP, controls and AI resupply policy.

## Verification
- 34 JS syntax checks. 12 inherited regression suites, 8 fixed-seed 120-update map simulations, all remained in play with 12–40 enemies. Gap test on revision 16: 10 traversable heavy-vehicle passages, core remains blocking. Dedicated exact trace test: 10 grazing segments; 3957 accepted adjacent navigation edges verified against exact solid trace on one seed.
- Chromium inline DOM/Canvas test with mocked storage/RAF: start off-road, drive and fire, 140 HP, pause/abort, new campaign from stage 1; no page errors. Screenshot inspected.
- No measured FPS, physical Bluetooth, long battle, production deploy or offline lifecycle test. Water sampling and body collision remain approximations. Road finish is aesthetic only; no change to terrain speed. Spawn shelter is not guaranteed in every direction.

- Dedicated Chromium pixel test: road patina and ground litter produce nontransparent pixels on real seeded terrain (9887 and 633 maximum in sampled tiles).
