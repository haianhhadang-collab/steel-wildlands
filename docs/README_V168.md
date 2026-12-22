# V168.0 — Local Traffic & Bridge Detail
Based on V167.0. Static collision geometry, spawn generation, weapon balance, controls, player vehicle and colors, and enemy count (Auto / 1–40) are retained.

- Reuse the swept local player-chassis obstruction check for routine route braking, tactical motion, moving alignment, and candidate detours. Ally yielding priority remains ally-only. A player blocking the corridor is not treated as an allied vehicle.
- Discard obsolete waypoints when a recovery finishes, and request a fresh plan from the actual position. Brake while waiting for a detour retry; no teleportation or collision-radius relaxation.
- Add deterministic wheel-lane wear and aggregate on existing dry bridge decks, plus cached highlights on mature leaf clusters (not in explicit low quality). No new colliders or per-frame art loops.
- Update HTML asset versions, menu version and service worker cache to V168.0.

## Verification
- 34/34 JavaScript syntax checks; HTML and service-worker local asset references present.
- Chromium with inline HTML/CSS/JS and manual physics stepping: eight independent random maps, 40 enemies each, 30 simulated seconds per map. Player damage temporarily disabled only in the test harness. All 320 enemy starting positions safe, no sampled living vehicle center in water or physical collision footprint in solid terrain, no nonfinite positions or page errors. Sampled every 30 physics steps.
- Separate eight-map bridge test: 108 dry corridor checks (three offsets per bridge, both directions); all passed. One isolated AI vehicle driven across a bridge per map, eight successful crossings within four units of destination, no unsafe physical step.
- Focused mock movement tests: braking when player obstructs corridor, resuming when clear, combat route check and stale path invalidation; all passed. Previous watchdog and replan tests also passed.
- Menu 1/17/40/Auto, local setting persistence, EN switch, 390x844, 844x390, 1280x800, 800x1280 and 1366x768; mocked gamepad adjustment passed.
- Limits: no physical device FPS, hardware gamepad, audible output, live Netlify or service-worker lifecycle verification. Tests are not exhaustive over random seeds or multi-car congestion; bridge traversal used isolated vehicles. No geometry or wreck collision changes. No proven performance improvement; added static art has not been benchmarked on actual hardware.
