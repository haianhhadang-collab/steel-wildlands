# STEEL WILDLANDS V45.0 – Input Safety & System Review

- Correctly release every touch input source and pending touch-only edge before hiding the controls when a controller is connected, changing touch settings, or resizing the screen. Independent keyboard/gamepad inputs are retained.
- Suppress held weapon buttons during entry/resume until released (including menu confirmation). On window focus loss, pause an active battle rather than immediately accepting held controls again.
- Raw-controller menu confirm/back use configured gun/rocket buttons. Standard controller menu confirm defaults to a primary or first non-close button if no button has focus. Single active controller only.
- V44 world generation, vegetation, rendering assets, quality profiles, audio and AI are retained; save format unchanged. PWA version/cache bumped to 450.

## Verification in this environment
- Chromium with injected JS/CSS and simulated gamepad snapshots: 8 analog directions, D-pad, three weapons with ammunition decrement, dead zone, classic steering, raw remapping, Start pause/resume, disconnect fallback, denied API, held-touch switching, manual hide, resize, held-confirm on entry, held gun on resume, and focus loss.
- Eight maps opened via actual selection menu, with correct enemy count and at least 1200 units separation; 600 simulation steps on map 8 with raised player HP for endurance; four obstacle routes, coordinated firing, rocket-only engagement, valid save reload and seven corrupt-save mutations.
- Desktop/tablet/phone graphics profiles rendered; budgets unchanged. Audio 27 buffers, 20 voice cap, pause/resume, mute, ambient and win/lose checked. No page errors in completed test suites.
- Local HTTP server returned 200, but Chromium navigation failed with ERR_BLOCKED_BY_ADMINISTRATOR; actual service worker/offline operation not verified. Actual Bluetooth hardware, FPS, thermal performance and Netlify deployment not tested.
