# STEEL WILDLANDS V16.0 – Natural Frontiers

Changes from V15:
- Local allied-vehicle awareness: AI checks whether a live friendly vehicle is blocking its direct firing line. At medium distance it may choose a short, safe lateral maneuver; it cancels on loss of sight, low-level recovery or other priority states. Friendly damage remains enabled in the projectile simulation. No shared remote player coordinates.
- Refresh local perception at valid sight distances and clear stale sight beyond the maximum range.
- Random new player spawns prefer an interior safe location; saved positions and world generation are retained.
- New seeded conifer silhouettes, irregular branch textures and snow patches; terrain tiles remain cached. Dual soft headlights replace hard-edged single cone.
- Version and service-worker cache updated. Same-origin save schema retained.

Verification: Node syntax checks of all JS files; Chromium inline testing with simulated localStorage: eight stages, 64 map seeds and 512 safe samples, another 64 interior player spawn checks, 1,200 simulation steps with 40 enemies (test-only increased player HP), weapon/input/save/load, win/loss, bilingual and mobile layout. Seven close combat scenarios, rocket-only/empty/blocked-shot, five ranged scenarios, a deterministic two-enemy scenario (blocked shot, lateral motion, forward vehicle fire, restored fire and cancellation when unseen or resupplying), Alt/Esc/visibility, eight zoom settings on four viewport sizes. No page errors reported in these runs. Real device FPS, actual gamepad, offline PWA and deployed Netlify site were not tested. Visuals remain Canvas 2D simulated depth; no claim of photorealism or parity with Velocity Warfare.
