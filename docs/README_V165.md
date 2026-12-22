# Steel Wildlands V165.0 — Traffic & Controls Refinement

Based on V164.0. Preserves enemy count storage and existing game rules.
- Recovery watchdog also handles blocked precision turns; an active recovery retains priority over routine combat (immediate hazard evasion still wins). Repeated blocked tactical movement can request recovery. Nearby AI avoids choosing an already reserved recovery endpoint. Reciprocal traffic waits briefly for one vehicle to yield.
- Player remains fully in control: a persistent solid-wall collision while throttling shows a reverse/turn hint, not automatic relocation.
- Enemy selector supports +/- buttons, exact selection, presets, and direct horizontal gamepad navigation. Counts are bounded at Auto and 40.
- Vehicle sprites include additional baked armor seams and fasteners. Ally corridor check skips out-of-range candidates earlier. No change to terrain footprints, weapons, or vehicle statistics.
- V165.0 service worker and asset cache keys updated.

Tests: Chromium inline-source simulation, menu counts 1/17/40/Auto, multiple viewports, mock Gamepad API, and forced stationary recovery trigger. Real device performance, physical controllers and deployed Netlify service worker require further testing.
