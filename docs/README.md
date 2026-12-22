# V189.0 — Mine Proximity Reliability
- Enlarged the abstract game proximity radius by 50% relative to V188.0 (2.25 times V185.0); player radius 29.25 → 43.875 game units. Blast radius remains 108, peak damage unchanged.
- Fixed stationary/dead laying vehicle preventing arming: arming uses 20 fixed ticks (1/3 simulation second), independent of owner motion. Owner alone is exempt from proximity activation until first leaving the circle; subsequent return can trigger. Timed/chain blast damage still applies to owner. Wall obstruction and swept crossing tests retained; inclusive circle boundary.
- Updated remembered-mine radius references and bilingual help; preserved four-state daylight, no dynamic weather, audio mix and graphics adaptation.
- Tests: 59 focused mine assertions (all eight chassis, boundary, crossing, obstruction, stationary/absent owner, owner exit/reentry, timer, damage, duplicate prevention); 24 map/viewport smoke runs with 40 opponents and 120 fixed steps, 960 safe spawns, zero unsafe live opponents at end of sampled runs; 36 daylight regression assertions. No real device FPS, physical controller, or live Netlify verification.

# Steel Wildlands V188.0
See README_V188.md for changes and test scope.
