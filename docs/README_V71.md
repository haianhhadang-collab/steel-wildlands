# STEEL WILDLANDS V71.0 — Control Safety & Landscape Detail

- Controller always overrides touch visibility, including the manually enabled touch mode. When disconnected, the saved touch preference is restored. If an active controller disconnects, the existing automatic pause remains.
- A neutral interlock requires the mapped buttons and both effective sticks to be released after connecting or resuming. The saved keyboard and gamepad mappings are not changed. The bilingual control settings explain the behavior.
- Reset frame accounting when restarting the timing clock so that stale render timing does not contaminate the next frame's adaptive-quality sampling.
- Roadside gravel highlights and small biome-specific vegetation details are baked into the existing tile cache. Decorative stones avoid solid borders as well as road and water. Bridge parapet detail uses global coordinates. No change to collision, AI, weapon balance, world generation, save schema, or desktop/tablet/phone rendering profiles.
- V71 asset URLs and service worker cache revision are synchronized. Netlify static publish root remains `.`.

## Verification in this session
34 JavaScript files passed `node --check`. 33 page scripts loaded in a Node VM with simulated DOM and Canvas. Eight maps each ran 90 simulation updates and invoked the drawing pipeline; all vehicle positions and HP were finite, and saved data validated. Eight controller/save checks passed (forced touch hidden, neutral gate, movement, pause/resume, disconnect, restore touch and load). Device profile calculations preserved 60/60/30 FPS targets. Static asset references and version query strings verified. Chromium navigation was blocked by environment administrator policy; no pixel rendering, browser PWA offline test, real controller or device FPS verification was possible. A longer supplemental run was not completed within its command timeout. No claim of new AI changes or real-device performance gain.

Deploy: upload this ZIP (or unzip and upload the folder containing index.html) to the existing Netlify site. Keep the same site origin to retain local saves. After deployment reload the page; check V71.0 in the menu.
