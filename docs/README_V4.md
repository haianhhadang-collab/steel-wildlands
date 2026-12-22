# IRON DOMINION V4.0 — Scenic World & Controls
Static Netlify site, single-player, Vietnamese/English, 8 maps, 4320×3600 units. Deploy the ZIP contents at the site root.

## Changes
- Deterministic global terrain shading, grass detail and field rows; redesigned deciduous tree crowns, roofs, buildings, rock facets, river cross-section and lake gradients. 3D-styled pickup crates retain the original labels and gameplay. The minimap now shows lakes and avoids displaying vertical roads across water.
- Prewarm the actual initial viewport instead of a fixed nine tiles. Limit runtime tile generation by a time budget and keep the existing cache/fallback. Align vertical road dashes globally. Correct dust trails during reverse driving.
- New battles try to keep all enemies at least 520 units from the player and 120 units apart. Old saved positions remain unchanged. World generation geometry and save format remain unchanged from V3. The spawn separation is a new design choice to reduce unfair initial attacks.
- Quick machine-gun taps now register; independent keyboard/gamepad/touch input source tracking prevents releasing one source from cancelling another. Localize ARIA labels and fix the menu version. Avoid a second rocket blast after direct player destruction.
- Service worker cache version updated and art4.js included. All runtime resources packaged locally.

## Verification
Six JS files syntax-checked. Chromium inline harness: 8 stages, 64 generated worlds, 512 sampled safe locations and 64 nonempty sample routes; stage 8 simulation 1200 steps (20 simulated seconds, player HP temporarily increased in the test only to avoid early defeat), finite vehicle coordinates and nonnegative ammo; weapon and input source tests, save/reload with emulated localStorage, win/loss, English menu and mobile viewport 412×915. No browser JavaScript exceptions observed in this run. Local HTTP navigation was blocked by the test environment, so actual PWA offline, deployed Netlify, browser persistence and physical device/gamepad performance remain unverified. Art remains below Velocity Warfare V119 target; no measured device FPS guarantee. No new road geometry or true 3D renderer introduced.
