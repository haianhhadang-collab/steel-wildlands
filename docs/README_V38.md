# STEEL WILDLANDS V38.0 — Dynamic Soundscape

## Changes from V37
- Original procedural Web Audio sound bank: 27 reusable sound buffers, with distinct firing, launch, mine deployment/arming, explosions, metal and terrain impacts, collisions, water/fall, braking, empty weapon, UI, start/result cues, engine, road surface and environmental loops. Existing bundled `assets/menu.ogg` is the only music track, shared by menu and battle at a lower battle volume.
- Positional effects fade with distance and pan left/right relative to the player. Nearby engine voices respond to vehicle type and speed. The phone profile uses at most three nearby enemy engines, desktop/tablet five, plus the player and one terrain loop. One-shot budget is 20, with player priority and rate limits. Audio is updated at 10 Hz; sounds are generated once and reused. No new remote assets.
- Settings > General: independently toggle effects/engines, music and ambience; four saved volume sliders. No pickup sound. Pause stops battle loops/music; resume restarts them. Hidden pages suspend audio; a browser gesture unlocks audio.
- All V37 graphics profiles, maps, physics, AI and speed/zoom rules retained. New cache/version V38.0. No change to save schema requirements.

## Validation
Chromium with inline source and original bundled music embedded as a data URI (local/remote navigation blocked in this environment). Real Web Audio graph running. Tested all eight map selections, sound buffer creation (27), actual fire and mine-arm hooks, additional direct sound events, rain ambience, distance rejection, simultaneous effects cap (20), silent supply pickup, pause/resume, independent mute, master volume zero, four sliders, victory/defeat cues, 600 fixed-step updates with 40 enemies (temporary boosted player HP for test), and saved seed restore. No page errors in the passing test. Syntax and cache file references checked separately.

## Limitations
Procedural sound is stylized, not a recording of real vehicles. No physical speaker/headphone listening test, mobile/tablet/laptop FPS or real-device audio latency/quality measurements. No actual Netlify or offline service-worker deployment test. Browser may require an initial click/tap or audio permission; use Settings > General to adjust.
