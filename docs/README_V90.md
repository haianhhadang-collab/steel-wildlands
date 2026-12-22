# STEEL WILDLANDS V90.0 — Surface & Lighting Realism

Deploy ZIP contents at the Netlify site root. Existing local settings and layout version 14 retained.

## Changes from V89
- Vehicle bodies and wrecks receive cached night/dusk color grading while menu previews retain daylight colors. Alpha edges preserved; headlamp and muzzle effects remain separate.
- Wet weather suppresses dry dust progressively and adds subtle spray behind moving vehicles, including on roads. Visual only: weather does not affect physics, AI sight, weapons or damage.
- Foreground cover now also occludes wrecks instead of leaving them painted over nearby canopies.
- Large boulders and buildings appear in the cached map background alongside trees, using terrain colors rather than enemy markers.
- Reversing direction now brakes toward zero before accelerating in the opposite direction, with the remainder of the fixed step used after crossing zero. Applies equally to player and enemies; normal acceleration, top speeds, steering modes, ammunition, damage and health unchanged.
- Retained 12 weather states, player HP +20%, finite-ammunition AI resupply policy, 8 maps, rounded junctions, mouse wheel zoom, abort confirmation, analog controls, device profiles and save schema. Cache and HUD version updated.

## Verification on V90
- All 34 JS syntax checks; 33 page scripts loaded; 12 previous regression suites and 9 additional assertions passed (braking, rain transition, tint cache).
- Eight fixed-seed maps each completed 120 fixed updates with movement/fire, save and resume successfully using mocked Canvas/storage.
- Chromium inline DOM/Canvas: stage 1, 120 HP, all 12 weather layers, pixel-level verification of night/dusk tint and preserved transparency, day/night render, movement/fire, wheel zoom, pause/abort/back and save passed without page errors. No physical gamepad, actual Netlify or offline lifecycle testing; no sustained FPS measurement. Map layout unchanged, physical vehicle model remains stylized.
