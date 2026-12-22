# STEEL WILDLANDS V35.0 – Biome Detail & Navigation

V34.1 base. All eight maps remain open from the main and pause menus. Existing map geometry, speed levels, weapon rules, save format and device-specific graphics budgets unchanged.

- Theme-specific static ground finish: woodland ferns, meadow flowers, tropical ground, sand ripples, snow drifts, canyon strata, weathered surfaces near urban/industrial buildings. Deterministic per seed and cached in terrain tiles.
- Desert and selected island palm trees use layered curved fronds and detailed trunks. Existing collision radius retained.
- AI ordinary navigation brakes and aligns before driving, checks a forward corridor, selects a bounded local detour if blocked, clears detours when a new route target is chosen. It does not use concealed player positions. Existing close combat, cover and hazard logic retained.
- Updated version display and PWA asset revision.

Tests in Chromium with inlined code, simulated localStorage and manually advanced simulation: three passes through all eight map buttons with progress zero; each had expected enemy count, safe spawn and at least 1200 units separation; 90 ticks per map per pass. Four controlled obstacle approach orientations showed safe movement away from the blocked line without losing health (not a proof of reaching every goal). 600 further ticks of map 8 with artificially raised player health; finite enemy positions and nonnegative ammo. Save and restore seed and map 8; rendering smoke checks at desktop/tablet/phone profiles. No page errors reported. Local file navigation is blocked in test environment; real FPS, physical touch/gamepad, live Netlify and offline PWA not verified.
