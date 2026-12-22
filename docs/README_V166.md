# Steel Wildlands V166.0 — Recovery & Terrain Polish

Based on V165.0. Existing map geometry, physics footprint, player vehicle, count selection and weapon rules remain unchanged.

- Recovery distinguishes static obstructions from transient allied traffic. Wait up to 0.75 seconds for a blocked escape corridor, then retry without a new 2.8-second watchdog delay. Active recovery is retained during brief hazard overrides. Brake using remaining distance and settle at low speed before releasing the recovery state. Escape timeout is now six seconds.
- Radar refresh is capped at 10 Hz in an active battle, with immediate updates on state/world/size changes. Simulation remains at its original fixed timestep.
- Existing baked road-edge chips and shore deposits have subtle extra highlights and shadows; no new colliders.
- HTML asset query strings, menu version and service worker cache updated to V166.0.

Verification: 34 JavaScript syntax checks; HTML resource references present; eight randomized battlefields with 40 enemies each, up to 30 simulated seconds each. All 320 enemy spawns safe; no non-finite coordinates or sampled living vehicles inside solid terrain/deep water; no page errors. Six battles ended before 30 seconds due to player defeat. Menu counts 1/17/40/Auto, VI/EN, viewport checks, mock controller and forced recovery tests passed. Mocked traffic test verified short wait, resumption, prolonged-block retry and braking command. Tests use Chromium inline source, not deployed Netlify. No physical controller or device FPS measurements; not exhaustive terrain/traffic testing.
