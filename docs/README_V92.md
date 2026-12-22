# STEEL WILDLANDS V92.0 — Vehicle Survival & Terrain Traces
Deploy contents at Netlify root.

## Changes from V91
- Player HP is 140% of base model HP (previously 120%); default combat vehicle 140 HP, armored 308 HP. Enemies unchanged. Original and V88–V91 standard saves migrate once, preserving HP proportion. Saved terrain version and controls unchanged.
- World-space paired tyre traces on soft terrain, based on actual successful movement, not attempted movement. Exclude road/water/solid samples; fade within 18 seconds; bounded memory and draw counts; low quality disables traces. Traces are cosmetic and are not saved.
- Add progressively visible chassis scuffs and a brief hit highlight, and align headlamp beams with front lens centers. No combat stats changed apart from player HP.
- Keep 12 dynamic cosmetic weather states, all AI resupply rules and V91 surface/lighting effects. Update HUD and cache version.

## Verification
- 34 JS files syntax checked; 13 inherited Node regression scripts passed. Eight fixed-seed maps: 120 update steps per map, successful save/resume. Mocked DOM/storage/Canvas for these runs.
- Chromium inline DOM and real Canvas: default 140 HP; 12 weather layers; lighting alpha, rain details; paired tracks verified by pixels, excluded on road/water; legacy 120/60 HP migrates to 140/70 exactly once; wheel zoom, drive/fire/save and abort confirmation passed. Damage overlay called without errors. No page errors in final run. Initial track test failed because test car was far from the actual player, corrected test setup and rerun passed.
- No measured FPS on target devices, physical gamepad, live Netlify or offline lifecycle verification. Visual effects remain stylized. No long-duration game test.
