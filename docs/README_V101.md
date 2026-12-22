# STEEL WILDLANDS V101.0 — Surface Motion & Material Detail
Deploy ZIP contents at Netlify root.

## Changes from V100
- During the defeat animation advance the visual clock without advancing elapsed battle time or applying additional combat damage. Remove duplicate ending time from wreck-smoke age. Stop drawing tyre dust and spray from vehicles frozen at battle end.
- Scale contact splash and leaf scatter by vehicle speed and patch size. Retain passable shrubs and shallow puddles, entry-only contact effects and existing physics.
- Rain rings in visible shallow puddles are clipped to the water silhouette, disabled in dry weather and low graphics; budget 24 on phone or 64 otherwise. Add cached sediment details to puddle art and baked inset service panel lines and fasteners to eight vehicle models.
- Preserve 140% player HP, no campaign save, sheltered off-road starts, existing AI, control and cosmetic-only weather rules.

## Verification
- 34 JavaScript syntax checks; 36 HTML refs, 48 SW precache paths exist. 18 inherited regression scripts completed successfully, plus four targeted assertions on splash scaling and ending clocks.
- Eight seeded map simulations, 120 steps each, all remained in play with 12–40 enemies; no persisted campaign. Includes inherited 10 gap crossings and 10 each shrub/puddle crossings and contact regression tests.
- Chromium inline DOM/Canvas with mocked storage and RAF: 30 updates, HP 140, fresh campaign, pause, abort, restart, no page errors. Pixel tests confirm new vehicle panels on eight types and rain rings only in wet conditions. Screenshot inspected.
- Not measured: physical device FPS, Bluetooth, long battles, deployed Netlify or offline lifecycle. Puddle contact remains approximate; no fluid simulation. Graphics use Canvas 2D.
