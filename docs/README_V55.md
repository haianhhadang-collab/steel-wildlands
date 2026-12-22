# STEEL WILDLANDS V55.0 — Deep Woodland Shelter

- Added a new routeVersion 12 pass that places many more giant shelter trees in open pockets, near travel lanes and across the mid-field, so hiding and breaking line of sight is easier without changing weapon, vehicle or weather rules.
- Weather remains purely cosmetic. No rain, fog, snow or sand effect changes movement, handling, AI accuracy or bullet/rocket behavior.
- Mature woodland sprites now have richer bark texture, stronger crown depth, softer ground shadows and brighter sunlit canopy edges. Giant shelter trees use their own larger baked atlas entries.
- New battles now generate with routeVersion 12. Existing saved battles still load with their original routeVersion.
- Updated menu, HUD and service worker/precache version to V55.

## Verification
- Syntax checked for all JS files.
- Deterministic world comparison run across all eight maps confirmed routeVersion 12 produces more large trees than routeVersion 11 while keeping navigable spawnable terrain.
- Browser smoke tests: game boot, map load, HUD render, menu render, and short simulation ticks completed without page exceptions.
