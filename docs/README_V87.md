# STEEL WILDLANDS V87.0 — Junction & Cover Audit

Deploy ZIP contents at Netlify site root.

## Changes
- Rounded concave corners at intersections with tangent-based curved fillets across the shoulder, edge and asphalt layers. Road centreline and collision geometry remain unchanged. Corner widening is visual.
- New layout version 14 adds large solid trees or boulders by replacing nearby small vegetation/rocks, with road/water/border clearance. Eight fixed-seed comparisons show increases in large cover. New terrain requires a new battle; old layouts are retained when resuming. V85 and V86 had shared layout version 13 despite different objects: default to V86; try V85 layout when saved positions conflict, and persist the chosen variant. Ambiguous legacy layouts may require starting a new battle.
- Mouse-wheel camera zoom on mouse-capable devices, with a 90 ms rate limit; ignores horizontal-only and Ctrl+wheel events. Existing zoom buttons retained.
- Abort battle with confirmation, Back/close returns to pause. Checks storage write result before exiting; training does not delete campaign save. Existing AI policy unchanged.
- Updated HUD, menu, asset query versions and service-worker cache.

## Verification
- 34 JavaScript files syntax checked; 33 game scripts loaded. Eight fixed-seed maps completed 120 updates, save and resume; nine existing regression suites passed.
- Chromium inline DOM/Canvas: inspected rounded crossroads; wheel zoom in/out, abort confirmation/back, simulated storage failure, and successful abort passed without page errors.
- Fixed seed 60071+level: Green Valley trees radius >=48: 100 to 132; Golden Desert rocks radius >=54: 57 to 91. Five further seed/map comparisons completed before timeout, all showed increased cover, valid spawn and no road overlap for the new cover. V85 legacy layout generator reproduced exact object arrays on eight fixed seeds.
- Actual Netlify deploy, offline service-worker lifecycle, physical Bluetooth and FPS not measured. No long-session stress test. Counts vary by seed; small scenery may be replaced rather than added to keep paths open. Road corner widening is visual only. Chromium smoke used mocked storage and manual updates.
