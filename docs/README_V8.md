# IRON DOMINION V8.0 — Organic Roads

- Replaces the straight arterial grid on new games with seed-dependent curved centre lines. Curvature, wavelength and phase vary by road and theme. Some longitudinal roads end in T-junctions. Bridge decks remain short straight sections for safe crossings.
- Shared geometry for road surface speed, bridge/water checks, obstacle placement, cached scenery, radar and full map. Longitudinal routes follow dry river corridors. Road markings stop at intersections. Night bridge lights follow the new bridge positions.
- Secondary trails are rounded and may receive a lateral arc; a candidate is accepted only if every segment passes the existing clearance test. A safe original trail remains when smoothing is unsafe.
- Static map art is cached per world and map size, avoiding repeated background drawing on every HUD refresh. Existing world size, opponents, single-player combat, UI and locally packaged assets remain unchanged.
- New saves record routeVersion=2. Older saves without this field use the original V7 geometry (routeVersion=1), so the next new game receives new roads rather than silently moving old terrain beneath a saved vehicle.

## Verification
- Node: 128 new worlds (16 seeds per theme), 576 bridge centre crossings checked using vehicle clearance; 241,594 sampled road centre points recognized by road geometry; longitudinal centre points checked for water; 391 shortened road branches across these worlds. 32 legacy seeds compared against V7 for objects, lakes, rivers, road anchors, navigation cells and weather/light state.
- Chromium inline with simulated localStorage: all 8 stages, 64 new worlds and 512 safe spawn samples, 64 path samples, 1,200 fixed simulation steps at 40 opponents (player HP temporarily increased), weapon/input checks, save/load, victory/defeat, English, mobile layout 412 x 915. No page exceptions. Separate 64-world trail test: 620 trails / 7,094 segments passed clearance; synthetic old-save resume retained legacy world version. Screenshots of roads and map inspected.
- Syntax checked all 10 JavaScript files. ZIP integrity checked.

Limitations: sampled tests are not proof for every possible seed. This is still Canvas 2D faux-3D; road network is curved and partly branched but retains a main east-west/north-south structure. Narrower bridges and roads are not simulated with elevation physics. Device FPS, temperature, real gamepad, real old player saves, offline service worker and deployed Netlify not verified. Art quality remains below Velocity Warfare V119.
