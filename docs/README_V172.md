# STEEL WILDLANDS V172.0 — Premium Adaptive Graphics Engine

Base: V171.0 Visual Clarity. Deploy this ZIP as a static Netlify site; index.html is at the root.

## Changes
- Separate initial detailed fallback tiles from complete tiles; progressively replace them with detailed tiles on every device. Mobile detail adds layered ground, water and bank artwork.
- Prebuild a world overview at battle start for uncached areas, including roads, bridges, water, terrain boundaries and obstacles. During play, display this temporary overview rather than synchronously generating many new tiles. It is intentionally less detailed until the full tile arrives.
- Prioritize visible missing tiles, then predictive prefetch and resolution upgrades. Retain existing higher-resolution tiles rather than unnecessarily rebuilding at a lower density.
- Adaptive terrain density: desktop 1.5–2.0, tablet 1.75–2.25, phone 1.5–2.0; desktop supersampling allowed up to 1.6 subject to performance. Mobile resolution floors unchanged. Tree sprites grouped by size and resolution.
- Coordinate the main terrain, fallback, overview and selected sprite caches using estimated pixel bytes. Visible tiles are protected; this is not a hard overall process RAM cap.
- Sample browser animation cadence and select nominally even divisors (30/60 for 60/120 Hz, 30/45 for 90 Hz). This estimates the cadence, not the physical display refresh rate. Fixed 60 Hz simulation and collision rules retained; bounded catch-up backlog increased to 0.5 s.
- Cancel pending touch actions when a pointer is canceled or capture is lost and no other source holds the action. Ordinary press/release still queues the action.
- Version/cache identifiers updated. Existing gameplay and settings retained; graphics remain automatic.

## Validation
Chromium with inline game source and emulated screen sizes, not physical devices. Final build: 8 maps x 3 profiles x 40 enemies (960); all started, no unsafe live vehicles after 120 fixed simulation steps, no reported page errors. One complete tile per map/profile finished successfully; clearing both detailed tile and fallback caches created no new synchronous fallback tiles during render. Touch cancel/release tested for rocket on all three profiles (6 rounds before and after cancellation). Player health temporarily increased only in test. Fixed seed, not exhaustive random map coverage.

Short real-time runs, 40 enemies, stationary player, approx 6.5 seconds, other automated tests running concurrently: desktop 56.2 FPS, tablet 33.7 FPS, phone 54.2 FPS. Largest gaps 104/111/62 ms respectively. Forced cold-cache render with pixel readback max 112/146/114 ms. These are not actual-device benchmarks and do not establish a performance improvement versus V171 or eliminate stutter. Overview generation and initial local fallback preparation still occur synchronously at battle start. Physical devices, controller hardware, long battles and actual Netlify service worker installation not verified.
