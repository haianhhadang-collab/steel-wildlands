# STEEL WILDLANDS V75.0 — Combat Precision & Terrain Performance

Built from V74.0, single-player. Eight battlefields, vehicle stats, game balance, saved-game schema and independent desktop/tablet/phone rendering profiles retained.

- Projectile collision now samples the entire segment up to the earliest vehicle contact, including the final partial interval. Solid geometry wins ties; four bisection iterations refine detected wall contacts. Collision remains sampled, not a mathematically exact continuous wall intersection.
- Precompute trail bounding boxes when the world is generated and skip routes outside a terrain tile (18-unit margin for stroke edges). Both full and fallback tiles use the same culling rule; complete paths are still painted to preserve joins. No change to terrain physics or trail colors.
- Hoist invariant square root and self-radius calculations out of local AI ally scans.
- Standard gamepad Start respects a custom action assignment instead of interrupting play. Default Start still pauses, and the on-screen pause remains available. The controls help documents this behavior. Other saved mappings and neutral interlocks remain unchanged.
- Cached chassis artwork adds ventilation slots, armor seams and fasteners; no additional per-frame drawing calls. V74 weapon artwork retained.
- Versioned assets and cache updated to V75.0; same Netlify root and localStorage keys.

## Validation performed
All 34 JS syntax checks; 33 page scripts loaded in Node VM; 90 simulation updates plus mocked Canvas draw on each of 8 maps (12–40 enemies); finite positions and HP, valid save data, 8 controller/save regression checks, 8 collision/AI regression checks, 7 analog and 3 combat approach checks, 4 detour and 4 custom controller checks, 6 projectile tests, 3 trail checks, 2 Start mapping checks, mocked weapon/chassis drawing for all 8 vehicle types, 3 independent quality profiles. HTML and service worker assets verified. No real browser pixels, FPS, Bluetooth, offline service worker, extended stress test or live Netlify deployment verified.
