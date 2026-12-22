# STEEL WILDLANDS V117.0 — Ground Footprint & Passage Audit

Based on V116.0. Rock collision now uses the convex hull of the same seeded base polygon as the corresponding painted rock (four renderer variants). The projected rock top and shadow do not block vehicles. No further reduction in vehicle drive radius, tree trunks, houses, or hazards. The spatial index uses the full hull bounding radius; swept collision uses offset edge segments and corner circles, with bounded outward release at tiny contact penetrations. Wall-impact normals use the nearest point on the hull. Cover blast checks follow rock and rectangular house footprints rather than their former circular approximation. AI retains a near waypoint when the next segment is blocked and can approach to three units before stopping, rather than stopping ten units away. No new per-frame art layer.

Tests in Chromium, with fixed seeds, 40 generated battlefield layouts (5 sets of 8 maps):
- Main set: 383 object gaps, 1676 shrub crossings, 1194 shallow puddles, 11558 road segments, 34407 navigation edges, 1791 solid centers; 120 simulation ticks on each map.
- New rock set: 269 rock bases matched to first polygon emitted by actual renderer, 538 formerly circular-blocked traversals (both directions), 269 inward stops, 269 outward releases, 32 actual acceleration runs, 56 additional smaller-vehicle traversals, 35836 independent lattice collision checks.
- House set: 136 wall-side passages and 136 inward stops, 15 actual acceleration runs. Touch analog 360 angles and release.
- Water set: 360 bridge crossings, 528 deep-water checks, 2574 edge segments, 1853 tree-canopy segments.
- Navigation set: 605 routes, 27323 route segments, 320 outward and 320 inward non-rock contact tests, all eight types on all maps, synthetic corner-waypoint test. Controller analog 360 angles and neutral/auto-hide checks in all suites. No page errors.

Limitations: convex hull can fill tiny visual concavities; vehicle remains a circular drive envelope, navigation has finite clearance and grid resolution; tested samples do not exhaust all possible procedural layouts. RAF was stubbed for controlled tests, so these are not FPS measurements. No physical device/Bluetooth or deployed offline lifecycle testing. Resource version and service worker cache updated to V117.
