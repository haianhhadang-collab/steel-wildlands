# STEEL WILDLANDS V89.0 — Environmental Realism & Motion

Deploy ZIP contents at Netlify site root.

## Changes from V88
- Vehicles lost to water or abyss still count as destroyed, but do not create a destructive explosion, floating wreck, or surrender flag/smoke at that position. Water losses have a short expanding splash/ripple visual. Ordinary combat destruction retains the existing explosion and damage rules. Legacy wrecks submerged in water are hidden when rendered.
- Vehicle-to-vehicle contact damps only the inward component of motion during closing contacts; separating vehicles and purely tangential motion are no longer arbitrarily slowed. Existing mass-weighted overlap correction and impact damage unchanged.
- Projectile trails are capped by travel since launch (derived from remaining life, without changing saves). Rockets have a small visible body and exhaust. Ballistic speed, range, spread, ammo and damage unchanged.
- Rain streak angle follows actual particle movement; weather ambience crossfades between states and reflects rain, dust and wind intensity. All 12 climate-weighted cosmetic weather states retained. No weather inputs to gameplay or combat RNG.
- Layout version 14, all 8 maps, player HP bonus of 20%, AI resupply policy, wheel zoom, pause/abort controls, gamepad mappings, device graphics profiles and save compatibility retained. Version/cache updated.

## Verification on V89
- All 34 JavaScript files syntax checked, 33 page scripts loaded in Node VM and Chromium. Eleven inherited regression suites passed (including AI resupply, route, pickup, controls, geometry, weather and persistence). Ten targeted realism assertions passed. Eight fixed-seed maps each completed 120 fixed steps, saving and resuming successfully.
- Chromium inline DOM/Canvas: stage 1 started at 120/120 HP, all 12 weather states rendered; splash and projectile visual samples generated and inspected; movement, fire, save, mouse wheel and abort/back/confirm passed without page errors.
- 48 precache paths and package integrity checked. Actual Netlify deployment, service-worker offline lifecycle, physical Bluetooth, audible weather blending and sustained FPS on user devices not verified. Collision and water physics remain stylized; no swimming, sinking simulation, or rigid-body solver.
