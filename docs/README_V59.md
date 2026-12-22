# STEEL WILDLANDS V59.0 — Woodland Tactics & Mine Routing

- AI cover selection tries alternative positions if the preferred path fails: at most three full path searches, one per obstacle; direct alternatives remain available. Only the last observed threat position is used.
- Hazard evasion rejects segments crossing remembered mine trigger circles, including a different witnessed mine. Expired or unwitnessed mines are not considered; movement away from an already overlapping remembered circle is allowed.
- Mine update skips empty lists and indexes vehicle owners once per step. Swept contact uses a conservative bounding-box rejection, retaining the original collision calculation. Existing arming, expiration, damage and chain rules unchanged.
- Mature conifers receive additional baked branch-tier highlights, including snow-covered trees. Geometry, tree density, vehicle types/colors, controls, audio, weather and independent rendering profiles unchanged.
- Versioned menu, HUD, HTML and service worker updated.

## Verification
- Chromium inline harness: 18 existing mine/vehicle assertions, 11 swept contact/hazard assertions, 7 malformed mine cases, 2 malformed shot/wreck cases, movement and pause, save restore, eight vehicle cards and 24 color options, focus and persistence. New targeted tests: alternative cover selection, three-search cap, direct route, known mine rejection, side route, expired memory, escape from circle, unknown mine, 20,000 randomized swept contact equivalence cases.
- Eight maps started through menu with correct counts and >=1200 separation; 90 steps each, four obstacle routes, teamwork, 600-step 40-enemy simulation (boosted player HP), save restore. Full harness was interrupted during device-profile checks; separate rerun completed all three profiles, seven generic invalid saves, rocket-only AI and render checks without page errors.
- Controller regression, native fullscreen at four viewports, 27 audio buffers and cap 20, 40 weather simulations across eight maps, 60 perception cases and 5 visual weather cases completed.
- Actual hardware, FPS, temperature, Netlify deployment and offline PWA not verified. No gameplay rebalance or engine change.
