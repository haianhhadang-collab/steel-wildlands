// V191: "Word gates" for STEEL WILDLANDS (LIT Education).
// A word is spoken and shown at the top. Three picture signs appear on open ground in front of the
// tank; drive onto the matching picture for +15% armour and a refill of 2 shells. A wrong picture
// stalls the tank briefly (never costs HP). Uses lit-learn.js + lit-vocab.js. Wraps the global
// startGame / update / showResult; game.js render() calls SW_WORDS.draw(ctx) in world coordinates.
(function () {
  'use strict';
  if (!window.LIT || typeof update !== 'function' || typeof startGame !== 'function') return;
  const AHEAD = 250, SPREAD = .5, TOKEN_R = 26, COOL_FIRST = 4, COOL_NEXT = 5, MAX_LIFE = 30, FAR = 760;
  const G = { on: false, active: null, cool: COOL_FIRST, flash: null, clock: 0 };
  const L = (vi, en) => (typeof config === 'object' && config.lang === 'vi' ? vi : en);

  // ---------- UI ----------
  const css = document.createElement('style');
  css.textContent = `
#swWordBanner{position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) + 54px);transform:translateX(-50%);z-index:30;
 display:flex;align-items:center;gap:.45em;padding:.35em .9em;border:3px solid #ffcf4a;border-radius:999px;background:#fff8e6;
 color:#1b2433;font:700 clamp(17px,3vw,28px)/1.15 system-ui,"Segoe UI",sans-serif;box-shadow:0 6px 22px rgba(0,0,0,.35);cursor:pointer}
#swWordBanner[hidden],#swWordNote[hidden]{display:none}
#swWordBanner i{font-style:normal;font-weight:500;color:#8a5a00}
#swWordNote{position:fixed;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 22%);transform:translateX(-50%);z-index:30;max-width:92vw;
 padding:.35em .9em;border-radius:12px;background:rgba(10,18,28,.88);color:#fff;font:600 clamp(14px,2.2vw,19px)/1.3 system-ui,sans-serif;text-align:center;pointer-events:none}
#swWordNote.ok{border:2px solid #37d67a}#swWordNote.bad{border:2px solid #ff5a5a}
.swWordPick{display:inline-flex;align-items:center;gap:.35em;margin-left:.5em;font-size:12px}
.swWordPick select{font:inherit;padding:2px 4px;border-radius:6px}
.swWordSummary{margin:.7em 0 0;padding:.6em .9em;border-radius:12px;background:#fff8e6;color:#1b2433;text-align:left}
.swWordSummary h3{margin:0 0 .3em;font-size:1em;color:#1b2433}.swWordSummary p{margin:.2em 0;color:#1b2433}.swWordSummary b{color:#d9480f}`;
  document.head.appendChild(css);
  const banner = document.createElement('button');
  banner.type = 'button'; banner.id = 'swWordBanner'; banner.hidden = true; banner.setAttribute('aria-live', 'polite');
  banner.addEventListener('click', e => { e.stopPropagation(); if (G.active) LIT.say(G.active.word); });
  const note = document.createElement('div'); note.id = 'swWordNote'; note.hidden = true; note.setAttribute('role', 'status');
  document.body.append(banner, note);
  let noteTimer = 0;
  function say(text, cls) { note.textContent = text; note.className = cls || ''; note.hidden = false; clearTimeout(noteTimer); noteTimer = setTimeout(() => { note.hidden = true; }, 2800); }
  function showBanner(w) {
    banner.innerHTML = '<span>🔊</span><span>' + (LIT.lang === 'zh' ? '找' : 'Find') + ':</span> <b>' + (LIT.lang === 'zh' ? w.zh + '</b> <i>' + w.py + '</i>' : w.en + '</b>');
    banner.hidden = false;
  }
  const hideBanner = () => { banner.hidden = true; };

  (function menu() {
    const host = document.getElementById('en'); if (!host) return;
    const lab = document.createElement('label'); lab.className = 'swWordPick';
    lab.append(document.createTextNode('Words'));
    const sel = document.createElement('select'); sel.id = 'swWordLang'; sel.setAttribute('aria-label', 'Word learning');
    for (const [v, t] of [['off', 'Off'], ['en', 'English'], ['zh', '中文']]) { const o = document.createElement('option'); o.value = v; o.textContent = t; sel.append(o); }
    sel.value = LIT.lang;
    sel.addEventListener('change', () => { LIT.setLang(sel.value); if (sel.value !== 'off') LIT.say(LIT.words[0]); });
    lab.append(sel); host.after(lab);
  })();

  // ---------- gameplay ----------
  // V191.1: the map's own collision lives on world (world.solid / world.water); a sign never sits on rock, tree, wall or water.
  const free = (x, y) => { try { return !world.solid(x, y, TOKEN_R + 6) && !(typeof world.water === 'function' && world.water(x, y)); } catch (_) { return false; } };
  function spawn() {
    const word = LIT.next(); if (!word) return false;
    for (const d of [AHEAD, AHEAD + 60, AHEAD - 50, AHEAD + 120]) {
      for (const turn of [0, .35, -.35, .7, -.7]) {
        const base = player.a + turn, spots = [-SPREAD, 0, SPREAD].map(k => ({ x: player.x + Math.cos(base + k) * d, y: player.y + Math.sin(base + k) * d }));
        if (!spots.every(p => free(p.x, p.y))) continue;
        const opts = LIT.choices(word, 3);
        G.active = { word, age: 0, tokens: opts.map((w, i) => ({ w, x: spots[i].x, y: spots[i].y })) };
        showBanner(word); LIT.say(word);
        return true;
      }
    }
    LIT.skip(word.id); return false;
  }
  function resolve(tok) {
    const w = G.active.word, ok = tok.w.id === w.id, meaning = w.pic + ' ' + LIT.label(w) + ' = ' + w.vi;
    LIT.answer(w.id, ok);
    if (ok) {
      const before = player.hp; player.hp = Math.min(player.max, player.hp + player.max * .15);
      let shells = 0;
      if (Array.isArray(player.ammo) && Array.isArray(player.caps)) { const old = player.ammo[0]; player.ammo[0] = Math.min(player.caps[0], old + 2); shells = player.ammo[0] - old; }
      let wpn = ''; try { wpn = window.Arsenal192?.reward?.() || ''; } catch (_) {}
      say('✓ ' + meaning + ' · +' + Math.round(player.hp - before) + ' HP' + (shells > 0 ? ' · +' + shells + ' ' + L('đạn', 'shells') : '') + (wpn ? ' · ' + wpn : ''), 'ok');
      try { if (typeof syncAmmo143 === 'function') syncAmmo143(); } catch (_) {}
    } else {
      player.v = 0;
      say('✗ ' + tok.w.pic + ' ' + L('chưa đúng. Đúng là ', 'is not it. Answer: ') + meaning, 'bad');
      setTimeout(() => LIT.say(w, .7), 350);
    }
    G.flash = { tokens: G.active.tokens, okId: w.id, hitId: tok.w.id, until: G.clock + 1 };
    G.active = null; G.cool = COOL_NEXT; hideBanner();
  }
  function miss() {
    const w = G.active.word; LIT.skip(w.id);
    say(L('Bỏ lỡ: ', 'Missed: ') + w.pic + ' ' + LIT.label(w) + ' = ' + w.vi);
    G.flash = { tokens: G.active.tokens, okId: w.id, hitId: null, until: G.clock + 1 };
    G.active = null; G.cool = COOL_NEXT; hideBanner();
  }
  function tick(dt) {
    if (!G.on || !(dt > 0) || state !== 'play' || !player) return;
    G.clock += dt;
    if (!player.alive) { if (G.active) miss(); return; }
    if (!G.active) { G.cool -= dt; if (G.cool <= 0 && !spawn()) G.cool = 1.5; return; }
    const a = G.active; a.age += dt;
    const reach = TOKEN_R + (typeof bodyRadius === 'function' ? bodyRadius(player) : 18);
    let best = null, bd = Infinity;
    for (const t of a.tokens) { const d = Math.hypot(player.x - t.x, player.y - t.y); if (d < bd) { bd = d; best = t; } }
    if (best && bd < reach) { resolve(best); return; }
    if (a.age > MAX_LIFE || bd > FAR) miss();
  }

  // ---------- draw (world coordinates, inside render) ----------
  function paint(g, tok, ring, glow, t) {
    const bob = Math.sin(t * .005 + tok.x) * 1.5, r = TOKEN_R;
    g.save();
    g.globalAlpha = .35; g.fillStyle = '#06131c'; g.beginPath(); g.ellipse(tok.x, tok.y + 5, r * .95, r * .5, 0, 0, Math.PI * 2); g.fill(); g.globalAlpha = 1;
    if (glow) { g.globalAlpha = .25 + .15 * Math.sin(t * .008); g.fillStyle = ring; g.beginPath(); g.arc(tok.x, tok.y + bob, r + 8, 0, Math.PI * 2); g.fill(); g.globalAlpha = 1; }
    g.fillStyle = '#fffdf6'; g.beginPath(); g.arc(tok.x, tok.y + bob, r, 0, Math.PI * 2); g.fill();
    g.lineWidth = 4; g.strokeStyle = ring; g.stroke();
    g.font = Math.round(r * 1.2) + 'px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#000'; g.fillText(tok.w.pic, tok.x, tok.y + bob + 1);
    g.restore();
  }
  function draw(g) {
    if (!G.on) return;
    const t = performance.now();
    if (G.active) for (const tok of G.active.tokens) paint(g, tok, '#ffcf4a', true, t);
    else if (G.flash && G.clock < G.flash.until) for (const tok of G.flash.tokens) {
      const good = tok.w.id === G.flash.okId, hit = tok.w.id === G.flash.hitId;
      if (good || hit) paint(g, tok, good ? '#37d67a' : '#ff5a5a', good, t);
    }
  }

  // ---------- hooks ----------
  const origStart = startGame;
  window.startGame = function (l, train) {
    const r = origStart.apply(this, arguments);
    if (r !== false) {
      G.on = LIT.lang !== 'off'; G.active = null; G.flash = null; G.cool = COOL_FIRST; G.clock = 0;
      hideBanner(); note.hidden = true;
      if (G.on) LIT.startSession();
    }
    return r;
  };
  const origUpdate = update;
  window.update = function (dt) {
    const r = origUpdate.apply(this, arguments);
    try { tick(dt); } catch (e) { console.error('[V191 word gates]', e); G.on = false; hideBanner(); }
    return r;
  };
  const origResult = showResult;
  window.showResult = function (win) {
    const was = G.on; G.on = false; G.active = null; hideBanner();
    const r = origResult.apply(this, arguments);
    if (was) try {
      const body = document.getElementById('modalBody'); if (body) {
        const s = LIT.session, missed = [...s.missed].map(id => LIT.byId.get(id)).filter(Boolean);
        const box = document.createElement('div'); box.className = 'swWordSummary';
        box.innerHTML = '<h3>' + L('Học từ', 'Words') + ' · ' + (LIT.lang === 'zh' ? '中文' : 'English') + '</h3>' +
          '<p>' + L('Đúng', 'Right') + ' <b>' + s.right + '</b> · ' + L('Sai', 'Wrong') + ' <b>' + s.wrong + '</b> · ' + L('Đã thuộc', 'Known') + ' <b>' + LIT.known() + '</b>/' + LIT.words.length + '</p>' +
          (missed.length ? '<p>' + L('Ôn lại: ', 'Review: ') + missed.map(w => w.pic + ' ' + LIT.label(w) + ' – ' + w.vi).join(' · ') + '</p>' : '');
        body.prepend(box);
      }
    } catch (e) { console.error(e); }
    return r;
  };
  setInterval(() => { try { if (!banner.hidden && state !== 'play' && state !== 'pause') hideBanner(); } catch (_) {} }, 500);
  window.SW_WORDS = { draw, get state() { return G; } };
})();
