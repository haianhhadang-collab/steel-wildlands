# STEEL WILDLANDS V81.0 — Adaptive Resupply AI

Upgrade from V80.0. Single player; eight maps, weapon capacities/damage, item quantities and respawn times, three steering modes and independent device quality profiles retained. Deploy ZIP contents at Netlify site root.

## AI behavior
- Both conventional and rocket ammunition must be empty before an enemy deliberately leaves combat for ammunition. Mines do not count as ranged ammunition. Vehicles without rocket capacity need only refill their supported weapon.
- Safe replenishment is committed until both ranged capacities are full. Under pressure (visible opponent within 155 units, visible opponent approaching the vehicle, or recent player-inflicted damage), any positive ranged ammo ends the ammo-refill commitment. Pressure persists 2.2 simulated seconds after the last observed cue; no hidden-player location is consulted. Return to combat when the player is visible, or search/patrol otherwise.
- Only at 15% HP or less does AI initiate a health supply trip. Health has priority over ammo. Under pressure, the health trip ends at 25% HP or higher; when safe, it ends at 65% HP or higher. An unfinished ammo refill resumes after healing if still necessary. Incidental pickups and short tactical cover maneuvers remain possible.
- Prefer matching ready crates, apply a soft penalty for stations already approached by an ally, check direct access for up to four candidates, and use respawning stations as a fallback when no matching ready crate exists. Existing finite path planning, mine avoidance and collision handling remain. Mines can still be dropped during a retreat with a close visible pursuer.
- Persist refill commitment, pressure timer and target in the existing save format; optional fields permit older saves. Reconcile the refill state at each movement step and immediately after pickup.
- Improve cached supply crate art with metallic relief, straps and color coding. Existing V80 graphics and quality profiles retained. Help text updated in Vietnamese and English. Versioned cache V81.

## Validation
- 34 JS syntax checks; 33 page scripts loaded in mocked DOM/Canvas.
- 26 policy cases and 9 actual update-loop pickup/save/reload assertions passed, including interrupted refill after healing and supported weapon limits.
- All 8 seeded map simulations passed on final AI revision (120 ticks each, two simulated seconds, 12–40 enemies; drive/fire, finite state, save/resume, mocked render).
- Regression scripts for collision/projectile geometry (11 cases and 1,280 traces across 8 maps), analog/controller, navigation, persistence, radar and art passed; 36 HTML references and 48 precache entries resolve.
- Browser rendering of new crates, long-duration autonomous battles, real device FPS, Bluetooth, offline service worker runtime and deployed Netlify site were not verified. Pursuit is a heuristic; unreachable or contested supplies can delay replenishment, and short tactical cover may interrupt combat without a supply trip.
