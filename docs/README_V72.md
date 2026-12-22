# STEEL WILDLANDS V72.0 — Collision & AI Refinement

Built directly from V71.0. Single-player, unchanged maps, graphics profiles, weapons, vehicle balance, control bindings and save schema.

- Vehicle overlap correction now uses chassis mass and redistributes blocked displacement to the other vehicle. Short safe steps avoid pushing through obstacles or into unsafe terrain. If both vehicles are fully blocked, overlap may remain until movement becomes possible.
- AI skips full route computation for nearby visible attack goals with a clear driving corridor; blocked corridors retain normal pathfinding. Empty-ammo vehicles no longer keep driving toward a depleted supply point when no usable supply is available.
- A flank blocked by another vehicle releases the old flank target and retries after a shorter cooldown, instead of waiting out the entire maneuver.
- Clear accumulated frame-work accounting when starting a battle. Independent desktop/tablet/phone settings retained (60/60/30 FPS targets, not measured results).
- V72 asset query strings, menu/HUD and service-worker cache synchronized. Netlify publish root remains `.`.

## Tests performed
All 34 JS files passed node --check; 33 page scripts loaded with a simulated DOM/Canvas in Node VM. All eight maps (12–40 enemies) ran 90 updates each and invoked rendering; vehicle coordinates/HP remained finite and save validation passed. Eight controller/save checks and three profile calculations passed. Eight focused checks passed: four collision cases, clear/blocked attack routes, depleted supply and blocked flanking. Static HTML and service-worker resources verified. These are code and simulated tests, not real pixel rendering, Bluetooth, FPS, offline service-worker, or live Netlify verification. No graphical asset changes in this version.

Deploy on the same Netlify site to preserve localStorage saves and settings. Upload the zip or extract it and upload the directory containing index.html. Confirm V72.0 after reload.
