# V174.0 — Team Coordination & Survival Priority

Based on V173.0; retains gameplay, graphics and automatic performance engine.
- Local sight reports are sent only from actual visual contact, to at most 3 nearby allies within 340 game units per report; 96-unit quantization, delivery delay 0.65–1.01 s plus AI scheduling, expiry 4 s, send cooldown 3.5–4.1 s. Receivers search, never acquire sight or relay hearsay. Existing direct knowledge, cover and supply missions take precedence.
- Supply contention scoring favors urgent nearby claimants. Nearby eligible AI within pickup radius may prioritize more urgent need, bounded to 10 units from the nearest eligible vehicle. A nearest eligible player keeps the pickup. No hard reservation or remote pickup.
- Local traffic tie-breaking prioritizes health resupply, then empty-ammo resupply, then other vehicles; stable ID tie-break and prior deadlock timeout retained. This is not a bridge reservation system.
- Retains health hysteresis (<=25% until >=65%), +25% health and 24-second respawn. No graphics quality or device configuration changes. Version labels, query strings and cache updated.

## Verification
34 JS syntax checks, HTML and service worker file references checked. Headless Chromium with inline source: 24 combinations (8 maps x 3 device/viewport profiles), 40 enemies each, 120 steps per combination, 960 safe initial positions and no unsafe live AI at final samples; no page errors. Player health increased in simulation only. Last 3 M34 cases run in separate session. 8 existing targeted survival tests and 2 actual pickup/unreachable-target tests passed. 13 isolated coordination, priority and stale-report checks passed; isolated tests use simplified geometry for some cases. Two 30s simulations with all 40 enemies at 20% HP: map 1 25 gained HP, 6 recovered >=65%; map 5 18 gained HP, 4 recovered >=65%. All 80 alive and safe at end; at most 4 world.path calls per step in these tests. No changes to release health, map layout or test-only settings.

## Limits
No complete playthrough, physical controller, actual hardware FPS, real Netlify or full coordinated bridge-crossing test. Not all 100 proposed rules are implemented. Traffic priority is a local heuristic, not a deadlock-free guarantee. Graphics inherited unchanged; no claims of new FPS or visual improvement.
