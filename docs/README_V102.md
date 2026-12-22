# STEEL WILDLANDS V102.0 — Player Mobility
Deploy ZIP contents at Netlify root.

- Player-only 1.12 multiplier to forward/reverse speed at all seven speed settings, all eight vehicle models, and all terrain/health modifiers. Enemy base motion unchanged.
- Existing motion formula uses squared speed factor for acceleration/braking (+25.44% for player); steering rate scales +12% and direct analog heading correction uses the same rate, preserving nominal turning radius and stopping distance at maximum speed.
- Updated bilingual speed menu and player vehicle preview. No change to HP, ammo, AI logic, graphics, weather, terrain geometry or campaign persistence. Collision damage remains dependent on actual impact speed.
- Verification: 34 JS syntax checks, 36 HTML refs and 48 SW paths; targeted 56 vehicle/speed-level pairs verified forward/reverse ratio, enemy speed and steering, plus acceleration; 18 regression scripts; eight seeded maps, 120 steps each, all in play, no campaign data saved. Tests ran in Node with mocked DOM/Canvas, not physical devices or deployed Netlify. No fresh Chromium run for this targeted patch.
