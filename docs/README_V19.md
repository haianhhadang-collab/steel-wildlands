# V19.0 — Mobile Clarity & Dual Touch

- Two touch layouts, selectable under Settings > Touch layout. Default: left steering, right throttle/reverse, weapons in lower center. Optional 8-way drive pad uses one thumb to drive and steer, with weapon controls on the right. Independent pointer IDs and release/cancel handling; input cleared on pause/blur. Right-hand controls raised to leave room for typical hosting badge; externally inserted overlays can vary.
- Compact landscape HUD, zoom beside radar in short landscape viewports, localized weapon labels, optional fullscreen button (browser support required).
- Auto starts at up to 1.65 device pixels per CSS pixel on touch devices, up to 1.5 elsewhere; low 0.9, balanced 1.35, high 2.25, limited by device DPR and pixel budget. Auto can step down on sustained slow rendering. Terrain tile cache resolution 450x450 (instead of 360x360) outside low mode; bounded cache. No geometry or simulation changes. Existing settings, saves, and 8 maps retained. 30 FPS remains the recommended phone target; high graphics may be slower.
- New service worker cache name for V19; files still packaged locally.

## Verified in Chromium (inline app, simulated storage, touch emulation with CDP)
- Four two-touch throttle/steer combinations, including release of either independent pointer; combined pad forward/turn + gun simultaneously; touch cancellation.
- Both layouts, no overlapping HUD/control rectangles at 780x310, 844x390, 640x260, 390x844, 1280x800 CSS viewports.
- 20 render quality/viewport combinations within pixel budget; auto sample at DPR 2.6: 1287x512 canvas for 780x310 viewport; terrain tile 450x450.
- All 8 stages started with expected enemy counts and safe spawn samples. Save/restore retained seed and route version. 1200 update steps with 40 opponents and boosted test player health. Alt does not pause; Esc pauses and resume works. No page exceptions recorded.
- All 15 JavaScript files passed Node syntax checks. ZIP integrity checked.
- Not verified: actual Samsung/Xiaomi/Dell performance, physical touch hardware, live Netlify overlays and fullscreen support, PWA offline/service worker. Browser navigation blocked by test environment; scripts loaded inline for tests.
