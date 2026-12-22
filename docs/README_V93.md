# STEEL WILDLANDS V93.0 — Terrain Contact & Wreck Visuals
Deploy contents at the Netlify root.

## Changes from V92
- Paired soft-ground tracks follow the actual rear axle and orientation at each endpoint; reverse direction uses the opposite axle. Reset the trace anchor on stop, reversal or out-of-range vehicles. Sample five points per segment to avoid drawing tracks across water, pavement or colliders. Ruts use an orientation-aligned edge highlight.
- Destroyed vehicles on land leave a cached scorch decal and cooling smoke for up to 22 simulation seconds; no added damage or collider. No scorch or smoke for water/abyss losses. New wrecks save an optional burn timestamp; old wrecks do not invent a new fire. Smoke is capped by device profile; low graphics omits these effects.
- Enemy HP bars scale with model size. Ignore expired projectiles before collision processing (including zero-life entries in old saves).
- Preserve player HP at 140% of base, 12 cosmetic weather states, resupply AI, existing map seeds, settings and gamepad mappings. Update HUD, cache and script version.

## Verification
- 34 JS files parsed, 13 inherited Node regression suites passed, plus 10 dedicated trace/wreck checks. All 8 fixed-seed maps passed 120 simulated updates, save/resume, and rendering calls with mocked Canvas/DOM/storage.
- Chromium inline real DOM/Canvas: 12 weather layers; tracks, light and wet surfaces; HP migration, driving, firing, saving, wheel zoom, abort confirmation. No page errors. Separate actual Canvas pixel tests: 1001 scorch pixels and 576 smoke pixels in test scene; smoke expires and no water scorch; zero-life projectile does not damage the player.
- No target-device FPS, physical Bluetooth controller, live deployment, service-worker offline lifecycle or long-duration gameplay verified. Effects remain stylized, not physical simulations.
