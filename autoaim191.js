// V191.1: auto aim for the player's tank.
// While the player fires (gun held, or a missile), the tank turns toward a locked enemy.
// The lock is the nearest enemy in clear sight when firing starts. It is kept while the player keeps
// firing, even if another enemy comes closer; a new target is chosen only after the player stops
// firing for a moment (or the locked enemy is destroyed or lost from sight).
// game.js calls AutoAim191.step(dt) right after the player's driving step and before firing, and
// AutoAim191.draw(ctx) inside render() in world coordinates.
(function () {
  'use strict';
  if (typeof update !== 'function' || typeof fire !== 'function') return;
  const KEY = 'iron.autoAim191', RANGE = 640, LOSE_RANGE = 820, TURN = 5.2, IDLE_RELEASE = .45;
  let enabled = true;
  try { enabled = localStorage.getItem(KEY) !== 'off'; } catch (_) {}
  const A = { target: null, idle: 99, firing: false };
  const L = (vi, en) => (typeof config === 'object' && config.lang === 'vi' ? vi : en);
  const angTo = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);
  const wrap = d => Math.atan2(Math.sin(d), Math.cos(d));
  const sight = e => { try { return typeof combatSightV146 === 'function' ? combatSightV146(player, e) : true; } catch (_) { return true; } };

  function pick() {
    let best = null, bd = Infinity;
    for (const e of enemies) {
      if (!e || !e.alive) continue;
      const d = Math.hypot(e.x - player.x, e.y - player.y);
      if (d < bd && d <= RANGE && sight(e)) { bd = d; best = e; }
    }
    return best;
  }

  function step(dt) {
    if (!enabled || state !== 'play' || !player || !player.alive || !(dt > 0)) { A.target = null; return; }
    const firing = !!(keys.gun || (typeof edge === 'object' && (edge.gun || edge.rocket)));
    A.idle = firing ? 0 : A.idle + dt;
    if (A.idle > IDLE_RELEASE) A.target = null;           // stopped firing: free to choose again
    let t = A.target;
    if (t && (!t.alive || Math.hypot(t.x - player.x, t.y - player.y) > LOSE_RANGE)) t = A.target = null;
    if (!firing) return;
    if (!t) t = A.target = pick();
    if (!t) return;
    const d = wrap(angTo(player, t) - player.a), max = TURN * dt;
    player.a = wrap(player.a + Math.max(-max, Math.min(max, d)));
  }

  function draw(g) {
    const t = A.target;
    if (!enabled || !t || !t.alive || state !== 'play') return;
    const r = (typeof bodyRadius === 'function' ? bodyRadius(t) : 22) + 12, k = r * .45, now = performance.now();
    g.save();
    g.translate(t.x, t.y); g.rotate(now * .0012);
    g.strokeStyle = '#ff5a3c'; g.lineWidth = 3; g.globalAlpha = .9;
    for (let i = 0; i < 4; i++) {
      g.rotate(Math.PI / 2);
      g.beginPath(); g.moveTo(r - k, -r); g.lineTo(r, -r); g.lineTo(r, -r + k); g.stroke();
    }
    g.restore();
  }

  // Menu switch next to the language buttons (and the Words picker).
  (function menu() {
    const host = document.querySelector('.swWordPick') || document.getElementById('en'); if (!host) return;
    const lab = document.createElement('label'); lab.className = 'swWordPick';
    lab.append(document.createTextNode(L('Tự ngắm', 'Auto aim')));
    const sel = document.createElement('select'); sel.id = 'autoAim191'; sel.setAttribute('aria-label', 'Auto aim');
    for (const [v, txt] of [['on', L('Bật', 'On')], ['off', L('Tắt', 'Off')]]) { const o = document.createElement('option'); o.value = v; o.textContent = txt; sel.append(o); }
    sel.value = enabled ? 'on' : 'off';
    sel.addEventListener('change', () => { enabled = sel.value === 'on'; A.target = null; try { localStorage.setItem(KEY, sel.value); } catch (_) {} });
    lab.append(sel); host.after(lab);
  })();

  window.AutoAim191 = { step, draw, get target() { return A.target; }, get enabled() { return enabled; }, set enabled(v) { enabled = !!v; A.target = null; } };
})();
