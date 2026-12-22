# STEEL WILDLANDS V58.0 — Mine Contact & AI Review

- Armed mines now test the vehicle's swept path between simulation steps, including grazing crossings where both endpoints are outside the trigger circle. Newly armed mines test only the current position; there is no retroactive trigger.
- AI checks witnessed mine positions ahead based on vehicle size, current speed and nominal braking distance, capped at 180 units. No access to unknown mines. Original 1/3-second moving-only arming, 120-second lifetime from placement (unarmed mines wait), friendly fire and chain reaction rules retained.
- Saved shots must reference a real vehicle owner; optional wreck colors must be valid. New menu/HUD and versioned PWA cache. Geometry, vehicle stats, color choices, art, device profiles, audio and controller modules unchanged.

## Tests
- All 18 V57 mine/vehicle checks, seven invalid mine cases, real displacement and pause tests, valid save restoration, 8 model cards and 24 color controls; focus and chosen color persistence.
- Eleven additional assertions: outside endpoints, swept contact, damage on swept crossing, no retroactive trigger, near miss, high-speed lookahead, low-speed range, unknown mine, expired memory, unarmed mine past 120 seconds and immediate expiration on arming. Two additional invalid save cases and valid save check.
- Chromium inline harness: eight maps launched through menu; 90 steps per map; four route cases, teamwork, rocket-only AI, 600 steps in 40-enemy stage (boosted player HP), three quality profiles, generic malformed saves. Controller simulation and native fullscreen at four viewport sizes. Audio 27 buffers and voice cap 20. Weather 40 deterministic simulation runs, 60 perception checks, five render checks. All eight test scripts completed successfully.
- 34 JS syntax checks; 34 versioned HTML references and 48 precache paths; ZIP verified with root index.html. Browser harness does not verify actual deployment, offline PWA, real Bluetooth hardware, FPS or temperature. Swept path is a linear approximation of the vehicle center during a simulation tick.
