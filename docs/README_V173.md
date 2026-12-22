# V173.0 — Intelligent Survival Engine

Updated from V172.0. Graphics, adaptive quality, controls, physics, map generation and resource respawn quantities remain unchanged.

- AI enters health resupply at <=25% HP; it stays committed until >=65%, even under observed pressure. Health takes priority over ammunition. With no eligible crate it remains in survival mode, waits or moves away from a recently observed threat along a checked local route.
- Early ranged resupply when both usable ranged stocks are low (<=25%); replenishment target 65% of each supported ranged stock. An immediate engagement can interrupt nonempty ammunition refill, not healing.
- Ready crates preferred, with bounded route-length evaluation, unreachable-crate cooldown, congestion/urgency penalty, and reuse of the selected route. At most two path probes per resupply decision. This is a bounded heuristic, not a globally optimal path search. Crate collection and +25% HP, 24 s respawn unchanged.
- Ambush vehicles periodically turn to observe. Normal periodic mine deployment is suspended in supply mode. Rocket fire is inhibited if an ally is close to the target. Pickup-time perception now respects directional sight.
- Version identifiers and precache updated. Existing save structure retained.

## Verification
- All 34 JS files passed node syntax checks; 36 local HTML references and all 48 service-worker resources present.
- Headless Chromium with inline source, 8 maps x 3 viewport/device emulations x 40 opponents, 120 physics steps (2 seconds) per case: 960 safe spawns; no unsafe live AI at final sampling; no JS page errors. Player health was increased solely in the test.
- Targeted tests: 24% health transition, healing commitment under pressure, exit at 65%, low ammo, health over ammo, no-crate survival, reachable supply, actual two pickups (20 -> 45 -> 70%), rejection of a nearer unreachable mock crate.
- Four 10-second mass-wounded simulations (40 opponents at 20% HP each), all 160 still alive and safe at final sampling; two further 60-second tests on maps 1 and 5, all 80 still alive, 14 and 17 at >=65% HP respectively; no unsafe live AI at final sampling or page errors. At most four world.path calls in a single simulation step in those trials. No full-game or physical-device FPS guarantees.

## Limits
The 100-rule proposal is a design and regression checklist, not a claim of complete implementation. No new renderer, coordinated bridge reservation system, or full team communication system was added. Hardware FPS, physical controller, Netlify service worker and long-term game balance require real-device testing. Test modifications (player health, forced enemy damage, crate layout) were not included in the release.
