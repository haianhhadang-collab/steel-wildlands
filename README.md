# STEEL WILDLANDS V191.1 – English edition with Word Gates and Auto Aim

Top-down open-world tank combat (HTML5 canvas, PWA, no build step). Part of the LIT Education learning-game set.

## What is new in V191.1
- **Auto aim** (menu: Auto aim On / Off, on by default). When you fire, the tank turns toward the nearest enemy in clear sight and locks on. While you keep firing it stays on that enemy, even if another one comes closer; it picks the new nearest enemy only after you stop firing for a moment, or when the locked enemy is destroyed or lost from sight. A red bracket marks the locked enemy. Code: `autoaim191.js`.
- Fixed: word signs used a collision check that did not exist outside `world.js`, so a sign could sit on a rock, tree or water. They now use `world.solid` and `world.water`.

## V191.0
- The game now opens in **English** by default (the VN / EN buttons still switch language).
- **Word Gates**, on by default in English. The menu has a **Words** picker next to VN / EN: Off / English / 中文.

## Word Gates
- During a battle the game says a word and shows "Find: clock" at the top. Tap the banner to hear it again.
- Three picture signs appear on open ground about 250 px in front of the tank (never inside walls, trees or water).
- Drive onto the right picture: +15% armour and up to +2 shells.
- Wrong picture: the tank stops for a moment, **no HP lost**; the right answer is shown and spoken and comes back about 60 s later.
- Drive away (or wait 30 s): the answer is shown, nothing is counted as wrong.
- The result window adds a "Words" panel: right, wrong, known words, words to review.

## How it is wired
- `sw-words.js` wraps the global `startGame`, `update` and `showResult`; `render()` in `game.js` calls `SW_WORDS.draw(ctx)` in world coordinates. Physics and AI are unchanged.
- `lit-vocab.js`, `lit-learn.js`: the same shared word list and Leitner spaced-repetition core as Velocity Warfare V264 and ROADFIRE FRONTIER V45.15.
- Older release notes are in `docs/` (blocked from the public site by `netlify.toml`).

## Run
Serve the folder over HTTP (for example `python -m http.server`) and open `index.html`. Netlify: publish the folder as is.
