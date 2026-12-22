# STEEL WILDLANDS V80.0 — Visual Fidelity & Lighting

Upgrade from V79.0. Single player; eight maps, vehicle stats, AI behavior, collision rules, save format and storage keys unchanged. Separate device quality profiles remain unchanged.

## Visual improvements
- New cached headlamp art for each chassis; lamp origins follow individual vehicle dimensions. Beams are painted below the live chassis layer and remain visible when their source is just outside the viewport. Night only.
- Baked hood embossing, wheel recesses, ventilation and additional armored hatches, maintaining the existing sprite resolution, shape and draw count.
- Five soft cached dust/smoke textures replace hard-edged ovals, using the existing puff count. Correct the Y component for damage smoke even when a vehicle is stationary or on pavement. Reverse driving dust follows the direction of motion.
- Explosion atlas increased from 160 to 224 px, 16 frames retained; layered smoke and fine embers. Radius-aware blast visibility at viewport edges. No change to combat damage or blast radius.
- Seeded weathered asphalt surface detail on newly baked full terrain tiles. No geometry or collider change. Existing low quality dust suppression remains in effect.
- Additional maximum raw RGBA cache footprint is approximately 4.1 MiB for new lights, puff textures and the upgraded explosion atlas combined, excluding browser overhead. Road wear has an additional tile-bake cost. No measured frame-rate improvement claimed.
- V80.0 menu/HUD and v800 resource cache. Deploy the ZIP contents at the Netlify site root.

## Validation
- All 34 JavaScript files syntax-checked; 33 page modules loaded in a mocked DOM/Canvas environment.
- Seven regression scripts pass (AI/navigation, analog/controller, persistence, radar, projectile geometry, collision and art); geometry suite covers 11 cases and 1,280 traces across eight maps.
- All eight seeded 120-step map simulations pass on the final art revision, 12–40 enemies; drive/fire, finite state, save/resume and mocked render. Two simulated seconds per map, not long-duration play.
- Five focused motion tests pass: three severe smoke puffs, two opposite chassis orientations, reverse-driving dust, low graphics suppression.
- Isolated real Chromium Canvas tests: render 24 vehicle sprites across 8 types and 3 color variants; 8 lamp textures, 5 puff textures, 16 explosion frames. Nonempty visible sprites and cache reuse verified; final fade frame intentionally transparent. Visual inspection at enlarged scale. These tests are not a full game run.
- 36 HTML resource references and 48 precache entries resolve; quality22.js, world.js and gamepad44.js unchanged from V79. ZIP integrity verified.
- Full browser game navigation was blocked by the environment (ERR_BLOCKED_BY_ADMINISTRATOR). No real-device FPS, Bluetooth, offline service worker runtime, live Netlify deployment, or long-duration play verified.
