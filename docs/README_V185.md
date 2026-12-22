# V185.0 — Audio Balance & Feedback
- Music mix: menu multiplier .48 → .40, gameplay .23 → .17, keeping saved volume preferences.
- Separate pickup and healing cues; stronger local engine; reserve four effect slots for priority events, debounce UI clicks.
- Preserve final explosion/water impact tails on result screens; stop all effect voices on pagehide. Recheck music state after pending play resolves.
- No changes to gameplay, AI hearing, collision, graphics or timed mine rules.
- Tests: 16 audio assertions per simulated viewport (3 viewports), 24 short map simulations (40 enemies, 120 physics steps); final explosion priority revised after initial 21 map runs and retested on remaining 3. No hardware audio listening, FPS measurements or deployed Netlify tests.
