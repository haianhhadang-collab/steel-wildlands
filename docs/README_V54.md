# STEEL WILDLANDS V55.0 — Deep Woodland Shelter

- Weather remains visual/audio only. Tested across all eight maps; terrain and day/night rules remain as before. Night detection now drops stale contact immediately when the target leaves its existing sight range rather than waiting for the next perception tick.
- Light, nonuniform fog veil and soft relief lighting in mature broadleaf crowns. Crown detail is baked in existing static sprites; no changes to tree count, geometry, collision or device quality budgets.
- Additional validation for saved AI hazard/detour destinations, timers, and consistency of alive/HP state. Fractional stored campaign progress is normalized to an integer. Save schema and localStorage keys unchanged.
- Updated menu, HUD and service worker/precache version to V55.

## Verification
- Chromium inline test harness: 40 deterministic simulation runs (8 maps x 5 weather types), 90 fixed steps per run, with drawing/prewarming suppressed during the simulation comparison. Equal JSON states of vehicles, AI, supplies, shots, mines, wrecks and elapsed time within each map. One seed per map. 60 AI perception checks and five visual weather render checks.
- Eight maps launched directly from menu, correct enemy counts and spawn distance >=1200; 90 steps per map, 600-step 40-enemy test with boosted player HP. Four obstacle routes, cooperation and rocket-only AI, three device profiles. 19 malformed save cases (7+4+8), valid save restore and immediate night contact loss verified.
- Simulated controller eight directions, D-pad, three weapons, automatic touch hiding, disconnect/reconnect, remapping, held-input guards and focus loss. Four viewport fullscreen tests; Web Audio 27 buffers, cap 20, pause/mute. No page exceptions in completed tests.
- 34 JS syntax checks, 34 versioned HTML references and 48 precache entries. Geometry, device profiles, audio and controller modules unchanged. ZIP checked.
- Real-device FPS, thermal behavior, physical gamepad, deployed Netlify and offline PWA are not verified. Tests are finite samples, not proof of every possible seed or combat encounter.
