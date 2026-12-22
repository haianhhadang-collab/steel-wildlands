# STEEL WILDLANDS V57.0 — Mine Safety & Controller Review

## Changes from V56
- Mine arming in the actual simulation checks real owner displacement rather than residual speed after a blocked movement. The cumulative 1/3 second requirement, invisible mines, 120-second expiry from placement (unarmed mines wait until activation), all-side damage, witness-only AI knowledge and armed chain detonation remain unchanged. Destroyed owners retain V56 behavior.
- Saved mine records now reject duplicate or unsafe IDs, future placement time, inconsistent armed/arming states, nonexistent owners and invalid used flags. Legacy mine records without new fields are accepted; already detonated mines are excluded from saves and restore.
- Model/color menu restores focus after rebuilding cards for keyboard/controller navigation. The bilingual help now explains the mine rules. Versioned HTML, menu, HUD and service worker cache updated.
- Map generation, artwork, quality profiles, weapons, controller and audio modules otherwise unchanged.

## Verification
- Chromium inline fixed-step harness: 18 original mine/vehicle checks, 8 models and 24 color controls, saved color and mine restore; additional checks for focus restoration, seven invalid mine records and legacy compatibility, 30 blocked movement steps, 19/20 real moving steps, pause, and save validity.
- Eight maps launched through menu; safe spawn and enemy counts, four obstacle routes, teamwork, rocket-only AI, 600 fixed steps in 40-enemy stage with boosted player HP, three graphics profiles and seven generic malformed save cases.
- Simulated controller eight analog directions, D-pad, three weapons, auto hide touch, remapping, disconnection and held-input protections; native fullscreen in four viewport configurations. WebAudio 27 buffers and cap 20. 40 weather runs (eight maps times five weather types, 90 steps each), 60 AI perception checks and five visual weather checks. No page exceptions in completed test suites.
- All 34 JS files parsed, 34 versioned HTML references and 48 PWA precache paths checked, ZIP CRC checked. Tests use inline harness, not live Netlify or an installed offline PWA. Real Bluetooth hardware, FPS and temperature are not verified.
