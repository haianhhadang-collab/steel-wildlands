# STEEL WILDLANDS V192.1 – English edition with Word Gates and Auto Aim

Top-down open-world tank combat (HTML5 canvas, PWA, no build step). Part of the LIT Education learning-game set.



## What is new in V192.1
- **Rivals use specials too.** Every so often one enemy gets a special weapon (a red badge with the weapon icon floats over it) and fires it along with its normal shots. Their specials hit softer than yours; ice only slows you for about a second and fire burns for about two seconds.
- **Landscape on phones.** Starting a battle on a phone asks for fullscreen and turns the screen sideways (Android Chrome, installed app). Where the browser cannot turn the screen (iPhone Safari), a "Turn your phone sideways" card pauses the battle while the phone is upright. It closes by itself when the phone is turned, or with "Keep portrait".
- Portrait HUD: the zoom buttons no longer sit on top of the top buttons when the radar is hidden.

## V192.0
- Auto aim (V191.1) also guides missiles to the locked target.
- **Special weapons.** Weapon crates appear near your tank (and a correct word answer gives one too). Drive over a crate to pick it up. Specials fire together with the normal gun, use no ammo, and last for a few shots:
  - 🚀 Homing missile: follows the nearest enemy and explodes.
  - ✨ Seeker rounds: a volley of three bullets that bend toward the target.
  - 💥 Cluster bomb: bursts into several small explosions.
  - 🔥 Fire shell: sets the enemy on fire (damage over time) and leaves burning ground.
  - ❄️ Ice shell: freezes the enemy for a few seconds (it drives slowly).
- The HUD shows the current special and its charges. Tap it, or press **Q**, to switch when you hold more than one.

## V191.1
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
