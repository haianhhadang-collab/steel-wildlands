# STEEL WILDLANDS V63.0 — Dual Stick & Tactical Identity

## Changes
- Standard controller defaults: R2/RT (button 7) gun, L2/LT (button 6) rocket, X (button 2 on Xbox; button 0 for identified Sony/PlayStation controllers) mine. D-pad buttons 12–15. For unknown/raw pads, button mapping remains editable. Start pauses/resumes standard controllers. Either analog stick drives in eight directions by default; strongest displacement wins, ties favor left. Four independently configurable axes, shared vertical inversion. Existing legacy default mapping migrates; custom mappings are preserved and can be reset to new defaults.
- AI type profiles vary memory, search sweeps, preferred combat distance, cover health threshold and approach speed. Nearby fast player engine can provide a coarse search location, not direct vision; no sound cue for stationary or distant player. Ambush roles no longer wait indefinitely when <=2 enemies remain. Existing AI cover, pathfinding and mine awareness retained.
- No changes to world geometry, weather, mine rules, armor, vehicle health or speed stats, graphics profiles, audio or palettes. Later proposed damage, difficulty and battle statistics features not part of this release.
- HTML/HUD/menu and service worker version advanced to V63.

## Verified in this release
- Chromium inline harness: 29 controller assertions (16 stick directions, conflict resolution, neutral, weapon mappings and releases, Sony Cross, D-pad), 13 additional assertions (actual ammo consumption, mine placement, save validity, drive, disconnect and reconnect safety), legacy/custom config migration, eight maps with 90 simulation ticks each, seven AI checks, one full gameplay render and settings render. No page exceptions in these tests. Synthetic controllers, not hardware. Tests suppress initial terrain rendering during intermediate map starts; final map rendered normally.
- Syntax checks all 34 JavaScript files; local HTML references and service worker paths, ZIP integrity. Real device performance, physical Bluetooth, full legacy regression and offline deployment not verified.
