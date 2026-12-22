# Steel Wildlands V167.0 — Mobility & Route Efficiency

Based on V166.0. The player chassis, weapons, maps, collider sizes, enemy count menu (1–40/Auto), and input scheme remain unchanged.

- Recovery checks the swept escape corridor against the player's chassis as well as allied vehicles. Moving away from the player is permitted. This check applies to local recovery, not targeting or ordinary enemy pursuit.
- The six-second escape deadline is checked even while braking close to the escape point. Failed attempts follow the existing retry cooldown.
- AI keeps updating perception and destination but defers path construction during an active recovery; the existing recovery finish requests a new route from the actual position.
- Add continuous low-contrast wheel ruts to the dirt trail base layer, with biome-specific colors. No new collision geometry.
- Versioned CSS/JS assets and service worker cache updated to V167.0.

Verification: 34 JavaScript files syntax checked; all referenced HTML and service-worker precache assets present. Eight standard randomized 40-enemy battles simulated for up to 30 seconds each, all 320 enemy spawns safe, zero non-finite coordinates or living vehicles in solid/deep-water terrain at sampled times, zero page errors. Five battles ended early on player defeat. Menu count 1/17/40/Auto, VI/EN, five viewport sizes and simulated gamepad stepper tested. Forced recovery, traffic wait/resume/retry, braking, player corridor blocking, deferred route generation and expired recovery tested. Chromium with embedded code; no real-device FPS, physical gamepad or deployed Netlify verification. Random terrain and traffic tests are not exhaustive.

Additional stress test: four randomized maps (0, 2, 4, 7) with 40 enemies each, 60 simulated seconds each. Player damage disabled only in the test harness, not in distributed game. 0 sampled unsafe living-vehicle positions, 0 non-finite positions; no page errors.
