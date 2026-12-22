# STEEL WILDLANDS V73.0 — Analog Control & Combat Flow

Built from V72.0. Single-player. Retains maps, saved games, vehicle balance, key/button assignments, 8-way steering, classic steering, touch layout and independent quality profiles.

- Optional Analog 360° mode under Keyboard & gamepad: continuous stick direction and speed proportional to stick deflection. Either stick works; D-pad retains eight-way direction and full throttle. Existing 8-way and classic mode settings are unchanged. Neutral interlock, deadzone and automatic touch hiding retained.
- When an AI vehicle can see the target but cannot safely advance, close and ranged combat now fall through to route navigation rather than holding still indefinitely. Retreat remains conservative. Direct attack corridors use chassis clearance.
- Direction-aligned muzzle flash with twin-barrel rendering on heavy vehicles, distinct gun/rocket silhouettes and quick fade. Visual only: no projectile, damage or balance changes, no extra particle allocation.
- Reset displayed FPS averaging when a battle starts; no device graphics restrictions added. Desktop/tablet/phone targets remain 60/60/30 FPS.
- Netlify root and versioned asset/service-worker cache synchronized to V73.

## Validation
34 JavaScript syntax checks; 33 page modules loaded in Node VM; 90 simulation steps on each of eight maps, with mock rendering and valid saves; eight controller/save regressions; eight V72 collision and AI regressions; seven new analog tests, three approach/retreat tests and muzzle rendering calls; independent profile calculations; HTML/service worker resource checks. Extended runs (1,200 and 360 steps per map) did not complete within the execution time limit. No real-device FPS, Bluetooth, rendered-pixel, offline service worker or live Netlify tests. Deploy to the same site origin to retain browser saves and preferences.
