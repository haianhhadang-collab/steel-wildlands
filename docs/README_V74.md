# STEEL WILDLANDS V74.0 — Navigation & Controller Refinement

Built from V73.0, single-player. All eight maps, vehicle balance, difficulty settings, saved game schema, control assignments and independent desktop/tablet/phone rendering profiles retained.

- Bound expensive failed local detour searches to a 250–350 ms retry interval per AI vehicle. Direct corridors remain checked each simulation step, so movement can resume as soon as a route opens. Reset on changed tactical goal. This reduces repeated failed probes; no claim of measured FPS improvement.
- Screen-relative analog and eight-direction steering now give configured directional buttons priority over an active stick, including nonstandard controllers. Classic mode retains its original throttle/steer logic. Neutral interlock, disconnect pause, saved assignments and automatic touch hiding remain.
- Baked gun sleeve shading, rim and bore details on all eight vehicle chassis, including twin barrels; no new per-frame draw calls. Existing V73 muzzle flashes and terrain graphics retained.
- Updated HTML, HUD, settings version and service worker cache. Same Netlify publish root and storage keys.

## Validation
34 JavaScript syntax checks; 33 page scripts loaded in Node VM; 90 update steps plus mock draw on each of eight maps (12–40 AI vehicles), finite position/HP and valid save checks; eight controller/save regression checks; eight collision/AI regression checks; seven V73 analog checks and three approach checks; four V74 detour and four remapped controller checks, eight weapon-detail mock drawing calls; independent quality profile calculations. Resource links and ZIP checked. No real-device frame rate, rendered-pixel, long-session stress, Bluetooth, offline service worker or live Netlify verification. Deploy on same origin to preserve local saves.
