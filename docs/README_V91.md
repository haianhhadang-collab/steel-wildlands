# STEEL WILDLANDS V91.0 — Weather Surface & Visual Depth

Deploy the ZIP contents at the Netlify site root. Existing save schema, terrain layout version and settings are retained.

## Changes from V90
- Use one consistent dusk color grade for terrain, vehicles and foreground cover instead of a gradient tied to the camera. Supply crates also use day/night grading while retaining readable icons.
- Brighten the actual front lamp lenses at night; retain independent headlamp beams.
- Draw live vehicles and wrecks in one depth-sorted pass; continue to exclude submerged wrecks.
- Smoke drift reflects signed vehicle velocity and rises when the car is stationary, independently of its heading.
- Add deterministic world-space rain ripples to water and small wet-asphalt reflections to paved surfaces, with distinct light/heavy/storm intensities and bounded draw counts. Low quality omits these additional details; phone has its own smaller budget.
- Add grain and shallow fissures to cached large-rock artwork without changing colliders or map generation.
- Retain the 12 weather states as cosmetic effects only, player HP bonus, all existing AI policies, controls, map zoom and abort confirmation. No physics, weapon or AI balance changes. Update HUD and service-worker cache to V91.

## Verification on V91
- All 34 JavaScript files passed syntax checking. 13 inherited regression scripts completed successfully.
- Eight fixed-seed maps, 120 fixed updates each with driving/firing, successful save and resume using mocked storage/Canvas.
- Chromium inline DOM/Canvas: all 12 weather layers, 120 HP default player, night/day tint and alpha, movement/fire/save, wheel zoom, abort/back. Additional real Canvas pixel test confirmed both water and asphalt details during heavy rain; stationary smoke heading and mixed live/wreck depth ordering passed. No page errors reported.
- No sustained FPS measurement, physical Bluetooth controller test, live Netlify deployment or service worker offline lifecycle test. Rendering remains stylized; weather surface effects are illustrative rather than physical simulation.
