# STEEL WILDLANDS V88.0 — Dynamic Weather & Vehicle Survival

Deploy ZIP contents at Netlify site root.

## Changes
- 12 cosmetic weather states: clear, cloudy, light/heavy rain, thunderstorm, light/heavy snow, light/dense fog, wind, dust haze and sandstorm. Climate-dependent weighted choices, deterministic from map seed and battle time; a new choice every 48 seconds, 4-second crossfade. Repeats are possible. Rain/sand/wind ambience follows weather. Decorative overlay only; does not feed simulation RNG, vehicle physics, aiming, enemy detection, ammo or damage. Particle counts are bounded and reduced on low settings/phone profile. Lightning is a restrained soft flash.
- Player maximum HP +20% (rounded to nearest integer) on all eight vehicles; enemy HP unchanged. Old saves with original HP caps are upgraded once, keeping the health ratio. Vehicle selection shows new player max HP. Repair crates continue to restore 25% of max HP.
- A sustained collision with a solid obstacle cannot apply impact damage more often than every 0.45 seconds. Forest/cliff borders now attenuate blast damage like other cover. These are independent from weather and apply to all vehicles.
- Layout version 14 retained: no changes to terrain geometry, AI ammo/refill rules, zoom, abort, controller bindings, or save format. HUD and offline cache version updated.

## Verification
- 34 JS syntax checks; 33 scripts loaded. Nine inherited regression suites completed. Eight fixed-seed maps completed 120 fixed updates and save/resume checks.
- Weather selection tested over 96 map/seed combinations for 480 seconds each; all 12 states observed, 801 changes, no climate violations, deterministic selection; drawing with Math.random disabled passed. All eight vehicle health values and one-time legacy health migration checked; repeated wall impact test passed. Cliff splash cover and open line checked.
- Chromium inline DOM/Canvas: stage 1 at 120/120 HP, 12 weather layers rendered and inspected, movement/fire/save, wheel zoom, abort/back and confirm passed with no page errors. Preview uses the same map for illustration, even for weather normally confined to another map.
- Actual Netlify deployment, offline lifecycle, physical Bluetooth, sustained FPS and long battles on user devices not measured. Dense weather visually softens the screen by design but never changes simulation visibility or shooting. Existing game is stylized, not a real-world physics simulator.
