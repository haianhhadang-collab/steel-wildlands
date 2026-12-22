# STEEL WILDLANDS V79.0 — Combat Coordination & Controller Safety

Based on V78.0. Eight battlefields and single-player gameplay retained. Same vehicle stats, save format, storage keys, difficulty levels and separate device quality profiles.

- AI checks the circular collision envelope of allies and the near surface of its target, selecting the nearest ally in the firing path. This also catches overlaps and grazing contacts that the previous center-projection check could miss. This is a conservative center-ray check, not a guarantee against friendly fire after weapon spread or movement.
- New and reset controller profiles use continuous analog 360° by default. Existing valid steering choices and custom mappings are retained. Touch events cannot drive or fire while touch is disabled or a controller is connected; clear raw button history when the document is hidden.
- Cache vehicle collision radii once per simulation tick and reuse trigonometric values for dust/smoke; no decrease in visual density or graphics profile. Add baked side-panel recesses and fastener details to vehicle art.
- Update V79.0 labels and v790 resource cache. Deploy the contents of the ZIP at the Netlify site root.

## Validation
- Syntax check all 34 JS files; load 33 page scripts in Node VM with mocked DOM/Canvas, gamepad and localStorage.
- Eight new controller/touch checks and six ally geometry checks; exercise eight chassis types. Check existing classic steering and swapped gun/rocket bindings survive startup. Regression suites for analog, collision, navigation, save integrity, radar, muzzle and trail rendering all exit successfully.
- All eight deterministic 120-step simulations with 12–40 enemies: spawn, drive/fire, finite state check, save, resume, verify player snapshot and elapsed time; render with mocked Canvas. 120 steps = two simulated seconds per map, not a long play test.
- Geometry suite: eleven cases and 1,280 traces across eight maps; previous projectile and controller regressions pass.
- Verify 36 HTML resource references, 48 precache entries, unchanged quality22.js and ZIP integrity.
- No real browser/device rendering, actual FPS, Bluetooth, live Netlify deployment, long-duration play, or offline service worker runtime tested. The final reset-default alignment was checked by syntax/load and focused controller tests; full map simulations were run immediately before that UI-only alignment.
