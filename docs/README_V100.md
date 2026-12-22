# STEEL WILDLANDS V100.0 — Surface Interaction & Natural Detail
Deploy ZIP contents at Netlify root.

## Changes from V99
- Exclude low shrubs from the large-radius fallback solid query too; existing collision footprint and terrain revision otherwise unchanged.
- Keep shallow pools outside river channels including bridges. Puddles remain passable, with no movement, HP or weapon penalty. Suppress dry dust and dry tyre marks at sampled shallow-water points.
- Track per-vehicle surface entries with a WeakMap: avoid repetitive leaf/splash FX while continuously overlapping one patch; allow new contact after leaving. Rotated elliptical puddle contact is approximated by expanding axes by the vehicle radius. Bound new FX to two per move and existing global FX cap.
- Baked shrub foliage now uses depth-sorted clusters, individual leaf shading and veins; puddles have irregular rims, wet soil/slush colors and reflected highlights. No persistent flattened shrubs, fluid simulation or new collision obstacles.
- Retain 140% player HP, 12 cosmetic weather states, no campaign save, sheltered off-road start, existing controls and AI policy.

## Verification
- 34 JS syntax checks; 36 HTML refs and 48 SW precache paths verified. 17 inherited test scripts passed. Eight seeded map simulations, 120 steps each, completed in play with 12–40 enemies, no persisted campaign.
- New tests: 272 shrub centers with sufficient clearance for 45-unit solid query pass; 230 shallow pools in seed 60071 outside river channels; repeated overlap vs reentry splash, leaf contact, rotated elliptical puddle, dust suppression. Inherited tests include 10 heavy-vehicle crossings each for shrubs and puddles, plus full movement examples with unchanged HP.
- Chromium inline DOM/Canvas (mocked storage and RAF) confirms gameplay, HP, fresh campaign, pause/abort and nontransparent pixel output for updated shrub and puddle art plus prior effects; no page errors. Game screenshot inspected.
- Not measured: actual device FPS, Bluetooth, long battles, deployed Netlify or offline lifecycle. Puddle and collision geometry remain approximate.
