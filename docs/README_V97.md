# STEEL WILDLANDS V97.0 — Combat Feedback & Supply Visuals
Deploy ZIP contents at the Netlify root.

## Changes from V96
- Mine proximity checks now require unobstructed contact with the vehicle. The swept-contact check examines the nearest point and other samples within the trigger circle if needed. The existing mine arming, expiry and explosion damage are unchanged. This is a simplified gameplay collision rule, not a real-world mine simulation.
- During the defeat animation, existing projectiles finish their visual travel or disappear upon solid contact, and enemy muzzle flashes and hit reflections decay. No extra damage or combat updates after defeat. Victory clears outstanding projectiles rather than freezing them behind the result dialog.
- Four cached supply pallets remain visible while depleted, with a cosmetic progress ring for the existing 24-second refill timer. No added colliders, supplies or AI behavior changes. Solid terrain bullet impacts use dust/chips; vehicle hits retain metal sparks. Eight vehicle types receive cached towing point, mirror or protective hardware detail.
- Terrain revision 16 and V96 geometry retained; 8 maps, sheltered random off-road starts, no campaign or battle saving, player 140% original HP, 12 cosmetic weather states, controller/keyboard/touch bindings, wheel zoom and V81 resupply policy unchanged. Settings still persist.

## Verification
- 34 JS syntax checks, 36 local HTML references, 48 precache entries verified. Twelve inherited regression scripts and two dedicated V96 geometry scripts passed; 10 new mine/contact and defeat animation checks passed. Eight fixed-seed map simulations (120 updates each) remained in play with 12–40 enemies.
- Chromium inline DOM/Canvas with mocked storage/RAF: start, move/fire, HP, pause/abort, restart campaign from stage 1; no page errors. Direct pixel checks confirmed all 4 supply pad colors, 3 biome impact variants, and all 8 chassis detail variants render nontransparent pixels.
- Not tested on physical devices; FPS, Bluetooth, long battles, production deployment and offline service-worker lifecycle remain unverified. Graphical improvements are Canvas 2D; impact material is a biome-based approximation, and supply respawn remains an arcade mechanic. Existing collision geometry is approximate.
