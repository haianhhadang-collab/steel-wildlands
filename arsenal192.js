// V192.0: Special weapons ("Arsenal") for Steel Wildlands.
// Weapon crates appear near the player, and a correct word answer also gives one. Specials fire
// together with the main gun (they do not use gun or rocket ammo) while charges last:
//   🚀 homing missile · ✨ seeker rounds · 💥 cluster bomb · 🔥 fire shell · ❄️ ice shell.
// Fire sets enemies alight (damage over time + burning ground); ice slows their driving and firing.
// Hooks: stepProjectileV106, move, fire, startGame (wrapped) and Arsenal192.step/draw (called from game.js).
(function () {
  'use strict';
  if (typeof stepProjectileV106 !== 'function' || typeof shots === 'undefined') return;
  const L = (vi, en) => (typeof tr === 'function' ? tr(vi, en) : en);
  const clampN = (v, a, b) => Math.max(a, Math.min(b, v));
  const wrapA = a => Math.atan2(Math.sin(a), Math.cos(a));
  const rnd = (a, b) => a + Math.random() * (b - a);
  const D = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

  const W = {
    missile: { icon: '🚀', vi: 'Tên lửa đuổi', en: 'Homing missile', charges: 3, cool: 1.0, k: 1, life: 2.6, turn: 5.5, color: '#ff8a3c' },
    seeker:  { icon: '✨', vi: 'Đạn đuổi',     en: 'Seeker rounds',  charges: 5, cool: .6,  k: 0, life: 1.2, turn: 5.0, color: '#7df9ff', extra: 6 },
    cluster: { icon: '💥', vi: 'Đạn chùm',     en: 'Cluster bomb',   charges: 2, cool: 1.2, k: 1, life: 1.1, turn: 0,   color: '#ffd84a' },
    flame:   { icon: '🔥', vi: 'Đạn lửa',      en: 'Fire shell',     charges: 4, cool: .75, k: 0, life: 1.05, turn: 1.2, color: '#ff5a24', extra: 8 },
    ice:     { icon: '❄️', vi: 'Đạn băng',     en: 'Ice shell',      charges: 4, cool: .75, k: 0, life: 1.05, turn: 1.2, color: '#8fd8ff', extra: 6 }
  };
  const ORDER = ['missile', 'seeker', 'cluster', 'flame', 'ice'];
  const name = t => W[t].icon + ' ' + L(W[t].vi, W[t].en);
  const A = { ai: true, on: false, inv: {}, cur: null, cool: 0, crate: null, crateCool: 6, patches: [], frost: [], bomblets: [], trails: [], flash: 0, clock: 0 };
  const foes = () => (typeof enemies !== 'undefined' ? enemies : []).filter(e => e && e.alive);
  const free = (x, y, r) => { try { return !world.solid(x, y, r) && !(typeof world.water === 'function' && world.water(x, y)); } catch (_) { return false; } };

  function pickTarget(from, a, range = 720, cone = 1.3) {
    const lock = window.AutoAim191 && AutoAim191.enabled ? AutoAim191.target : null;
    if (lock && lock.alive && D(lock, from) < range + 120) return lock;
    let best = null, bd = Infinity;
    for (const e of foes()) {
      const d = D(e, from); if (d > range) continue;
      const da = Math.abs(wrapA(Math.atan2(e.y - from.y, e.x - from.x) - a)); if (da > cone) continue;
      const score = d + da * 220; if (score < bd) { bd = score; best = e; }
    }
    return best;
  }

  // ---------- launch ----------
  function launch(type) {
    const w = W[type], v = player, tgt = pickTarget(v, v.a);
    const offs = type === 'seeker' ? [-.16, 0, .16] : [0];
    for (const off of offs) {
      let a = v.a + off;
      const m = typeof muzzleV106 === 'function' ? muzzleV106(v, w.k, 0) : { x: v.x + Math.cos(v.a) * 26, y: v.y + Math.sin(v.a) * 26 };
      shots.push({ ...m, launch106: { x: v.x, y: v.y }, a, k: w.k, owner: 'p', tracked67: false, life: w.life, sp192: type, tgt192: tgt, age192: 0 });
    }
    try { Audio38.play(w.k ? 'rocket' : 'gun', v, .8, true); } catch (_) {}
    A.inv[type]--; if (A.inv[type] <= 0) { delete A.inv[type]; A.cur = ORDER.find(k => A.inv[k] > 0) || null; }
    A.cool = w.cool; chipUpdate(true);
  }

  // ---------- AI specials ----------
  // Enemy-owned specials are toned down (gun-sized base hit + small extra) so a child is not one-shot.
  const AI_EXTRA = { missile: 14, seeker: 3, cluster: 4, flame: 5, ice: 4 };
  const aiGap = () => ({ easy: 26, normal: 18, hard: 12 })[typeof battleDifficultyV66 === 'string' ? battleDifficultyV66 : 'normal'] || 18;
  function aiLaunch(e) {
    const it = e.sp192inv, type = it.type, w = W[type];
    const offs = type === 'seeker' ? [-.14, 0, .14] : [0];
    for (const off of offs) {
      const m = typeof muzzleV106 === 'function' ? muzzleV106(e, 0, 0) : { x: e.x + Math.cos(e.a) * 26, y: e.y + Math.sin(e.a) * 26 };
      shots.push({ ...m, launch106: { x: e.x, y: e.y }, a: e.a + off, k: 0, owner: e.id, tracked67: false, life: Math.max(1.4, w.life), sp192: type, tgt192: player, age192: 0, ai192: true });
    }
    try { Audio38.play(type === 'missile' || type === 'cluster' ? 'rocket' : 'gun', e, .7, false); } catch (_) {}
    it.n--; if (it.n <= 0) e.sp192inv = null;
    e.spNext192 = elapsed + 2.6;
  }
  function aiArm(dt) {
    A.aiClock = (A.aiClock ?? 8) - dt;
    if (A.aiClock > 0) return;
    A.aiClock = aiGap() * rnd(.8, 1.2);
    const near = foes().filter(e => !e.sp192inv && D(e, player) < 700).sort((a, b) => D(a, player) - D(b, player));
    const e = near[Math.floor(Math.random() * Math.min(3, near.length))];
    if (!e) { A.aiClock = 3; return; }
    e.sp192inv = { type: ORDER[Math.floor(Math.random() * ORDER.length)], n: 2 };
  }

  // ---------- flight + impact ----------
  function steer(s, dt) {
    const w = W[s.sp192]; s.age192 += dt;
    if (s.sp192 === 'missile' && A.trails.length < 140) A.trails.push({ x: s.x, y: s.y, life: .5, max: .5 });
    if (!w.turn || s.age192 < .05) return;
    if (!s.tgt192 || !s.tgt192.alive) s.tgt192 = s.ai192 ? (player.alive ? player : null) : pickTarget(s, s.a, 520, 1.6);
    const t = s.tgt192; if (!t) return;
    const want = Math.atan2(t.y - s.y, t.x - s.x);
    if (D(s, t) < 60) s.a = want; // terminal guidance: no orbiting around a close target
    else s.a += clampN(wrapA(want - s.a), -w.turn * dt, w.turn * dt);
  }
  function ignite(e, t, by) { if (e && e.alive) { e.burn192 = Math.max(e.burn192 || 0, e === player ? Math.min(t, 2.2) : t); e.burnBy192 = by; } }
  function chill(e, t) { if (e && e.alive) e.freeze192 = Math.max(e.freeze192 || 0, e === player ? Math.min(t, 1.6) : t); }
  // who a shot may affect: player shots hit enemies, enemy shots hit only the player
  const victims = s => s.owner === 'p' ? foes() : (player && player.alive ? [player] : []);
  function impact(s, target) {
    const w = W[s.sp192], x = s.x, y = s.y, by = s.owner, ai = !!s.ai192;
    if (target && target.id === by) target = null;
    if (target && !victims(s).includes(target)) target = null;
    const extra = ai ? AI_EXTRA[s.sp192] : w.extra;
    if (target && extra) { try { hurt(target, extra, by); } catch (_) {} }
    switch (s.sp192) {
      case 'cluster':
        for (let i = 0; i < 6; i++) { const a = i * 2.399 + Math.random() * .5, r = 28 + (i % 3) * 20; A.bomblets.push({ x: x + Math.cos(a) * r, y: y + Math.sin(a) * r, t: .08 + i * .08, by, ai }); }
        break;
      case 'flame':
        if (target) ignite(target, 3.5, by);
        A.patches.push({ x, y, r: 52, life: 2.8, max: 2.8, by, ai });
        break;
      case 'ice':
        if (target) chill(target, 3.2);
        for (const e of victims(s)) if (e !== target && D(e, s) < 90) chill(e, 1.8);
        A.frost.push({ x, y, life: .75, max: .75 });
        break;
    }
    if (typeof fx !== 'undefined' && fx.length < 100 && s.sp192 !== 'missile' && s.sp192 !== 'cluster') fx.push({ x, y, a: s.a, r: 18, t: 0, life: .25, kind: 'spark' });
  }

  // ---------- per-frame step (called from game.js update) ----------
  function step(dt) {
    if (!A.on || !(dt > 0) || state !== 'play' || !player) return;
    A.clock += dt; A.cool = Math.max(0, A.cool - dt); A.flash = Math.max(0, A.flash - dt);
    const firing = !!(keys.gun || edge.gun || edge.rocket);
    if (firing && player.alive && A.cur && A.inv[A.cur] > 0 && A.cool <= 0) launch(A.cur);
    for (const e of [player, ...foes()]) {
      if (!e.alive) { e.burn192 = 0; e.freeze192 = 0; continue; }
      if (e.burn192 > 0) {
        e.burn192 -= dt; e.burnAcc192 = (e.burnAcc192 || 0) + dt * (e === player ? 4 : 6);
        if (e.burnAcc192 >= 1.5) { e.burnAcc192 -= 1.5; try { hurt(e, 1.5, e.burnBy192 || 'p'); } catch (_) {} }
      }
      if (e.freeze192 > 0) e.freeze192 -= dt;
    }
    if (A.ai) {
      aiArm(dt);
    }
    for (const p of A.patches) { p.life -= dt; for (const e of victims({ owner: p.ai ? 'ai' : 'p' })) if (D(e, p) < p.r + 12) ignite(e, 1.3, p.by); }
    A.patches = A.patches.filter(p => p.life > 0);
    for (const b of A.bomblets) { b.t -= dt; if (b.t <= 0) { try { if (b.ai) blast(b.x, b.y, 44, 7, b.by, 'blast', b.by); else blast(b.x, b.y, 48, 11, 'p', 'blast', 'p'); } catch (_) {} } }
    A.bomblets = A.bomblets.filter(b => b.t > 0);
    for (const f of A.frost) f.life -= dt; A.frost = A.frost.filter(f => f.life > 0);
    for (const t of A.trails) t.life -= dt; A.trails = A.trails.filter(t => t.life > 0);
    crates(dt);
    chipUpdate(false);
  }

  // ---------- crates ----------
  function crates(dt) {
    if (!player.alive) return;
    if (!A.crate) {
      A.crateCool -= dt; if (A.crateCool > 0) return;
      for (let i = 0; i < 24; i++) {
        const a = player.a + rnd(-1.4, 1.4), d = rnd(230, 420), x = player.x + Math.cos(a) * d, y = player.y + Math.sin(a) * d;
        if (!free(x, y, 30)) continue;
        A.crate = { x, y, type: ORDER[Math.floor(Math.random() * ORDER.length)], age: 0 }; return;
      }
      A.crateCool = 1; return;
    }
    const k = A.crate; k.age += dt;
    if (D(player, k) < 40 + (typeof bodyRadius === 'function' ? bodyRadius(player) * .5 : 10)) { grant(k.type, true); A.crate = null; A.crateCool = rnd(8, 12); return; }
    if (k.age > 30 || D(player, k) > 900) { A.crate = null; A.crateCool = rnd(3, 5); }
  }
  function grant(type, say) {
    const w = W[type]; A.inv[type] = (A.inv[type] || 0) + w.charges; A.cur = type; A.flash = 1.2;
    if (say) { try { toast(L('Vũ khí: ', 'Weapon: ') + name(type) + ' ×' + A.inv[type]); } catch (_) {} }
    try { Audio38.play('pickup', player, .7, true); } catch (_) {}
    chipUpdate(true);
    return w.icon + ' ×' + A.inv[type];
  }

  // ---------- HUD chip ----------
  let chip = null, chipHTML = '';
  function chipUpdate(force) {
    if (!chip) {
      const host = document.getElementById('ammo'); if (!host) return;
      chip = document.createElement('button'); chip.type = 'button'; chip.id = 'arsenal192'; chip.className = 'arsenal192';
      chip.title = L('Đổi vũ khí đặc biệt (Q)', 'Switch special weapon (Q)');
      chip.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); cycle(); });
      host.after(chip);
    }
    const show = A.on && !!A.cur && state !== 'menu';
    if (chip.hidden !== !show) chip.hidden = !show;
    if (!show) return;
    const others = ORDER.filter(k => k !== A.cur && A.inv[k] > 0).map(k => W[k].icon + A.inv[k]).join(' ');
    const html = '<b>' + W[A.cur].icon + ' ×' + A.inv[A.cur] + '</b>' + (others ? '<small>' + others + '</small>' : '');
    if (force || html !== chipHTML) { chip.innerHTML = html; chipHTML = html; }
    chip.classList.toggle('flash192', A.flash > 0);
  }
  function cycle() {
    const have = ORDER.filter(k => A.inv[k] > 0); if (!have.length) return;
    A.cur = have[(have.indexOf(A.cur) + 1) % have.length];
    try { toast(name(A.cur) + ' ×' + A.inv[A.cur]); } catch (_) {}
    chipUpdate(true);
  }
  addEventListener('keydown', e => {
    if (e.code !== 'KeyQ' || e.repeat) return;
    const b = (typeof config !== 'undefined' && config.bindings) || {};
    if (Object.values(b).includes('KeyQ')) return;
    if (state === 'play' && A.on) cycle();
  });

  // ---------- drawing (world coordinates) ----------
  function draw(g) {
    if (!A.on) return;
    const t = performance.now();
    for (const tr of A.trails) { const k = tr.life / tr.max; g.fillStyle = `rgba(185,185,180,${.32 * k})`; g.beginPath(); g.arc(tr.x, tr.y, 3 + (1 - k) * 8, 0, Math.PI * 2); g.fill(); }
    for (const p of A.patches) {
      const k = Math.min(1, p.life / p.max * 1.4);
      for (let i = 0; i < 8; i++) {
        const a = i * 2.399 + t * .0015, r = p.r * (.2 + .7 * ((i * 37) % 10) / 10), fl = 7 + 5 * Math.sin(t * .02 + i);
        g.fillStyle = i % 2 ? `rgba(255,115,30,${.6 * k})` : `rgba(255,215,90,${.65 * k})`;
        g.beginPath(); g.ellipse(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r, fl, fl * .75, 0, 0, Math.PI * 2); g.fill();
      }
    }
    for (const f of A.frost) {
      const k = f.life / f.max; g.strokeStyle = `rgba(200,243,255,${k})`; g.lineWidth = 4;
      g.beginPath(); g.arc(f.x, f.y, 18 + (1 - k) * 72, 0, Math.PI * 2); g.stroke(); g.fillStyle = `rgba(160,220,255,${.22 * k})`; g.fill();
    }
    for (const s of shots) {
      if (!s.sp192 || s.life <= 0) continue;
      const w = W[s.sp192];
      g.save(); g.translate(s.x, s.y); g.rotate(s.a);
      if (s.sp192 === 'missile') {
        g.fillStyle = 'rgba(255,170,60,.65)'; g.beginPath(); g.ellipse(-13, 0, 9 + Math.sin(t * .05) * 3, 3.5, 0, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#d33a2c'; g.fillRect(-8, -5, 3, 10);
      } else {
        g.globalAlpha = .5; g.fillStyle = w.color; g.beginPath(); g.ellipse(-6, 0, 12, 4.5, 0, 0, Math.PI * 2); g.fill();
        g.globalAlpha = 1; g.fillStyle = s.sp192 === 'ice' ? '#effcff' : s.sp192 === 'flame' ? '#ffe0a0' : '#fff';
        g.beginPath(); g.arc(0, 0, s.sp192 === 'seeker' ? 2.6 : 4, 0, Math.PI * 2); g.fill();
      }
      g.restore();
    }
    for (const e of foes()) if (e.sp192inv) {
      const w = W[e.sp192inv.type], bob = Math.sin(t * .008 + e.id) * 2;
      g.save(); g.translate(e.x, e.y - 42 + bob);
      g.fillStyle = 'rgba(120,20,20,.85)'; g.beginPath(); g.arc(0, 0, 13, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#ff6a50'; g.lineWidth = 2; g.stroke();
      g.font = '15px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(w.icon, 0, 1);
      g.restore();
    }
    for (const e of [player, ...foes()]) {
      if (!e || !e.alive) continue;
      if (e.burn192 > 0) for (let i = 0; i < 5; i++) {
        const a = i * 1.26 + t * .004, fl = 6 + 4 * Math.sin(t * .025 + i * 2);
        g.fillStyle = i % 2 ? 'rgba(255,110,30,.78)' : 'rgba(255,220,90,.82)';
        g.beginPath(); g.ellipse(e.x + Math.cos(a) * 13, e.y + Math.sin(a) * 13, fl * .65, fl, 0, 0, Math.PI * 2); g.fill();
      }
      if (e.freeze192 > 0) {
        g.fillStyle = 'rgba(170,225,255,.40)'; g.beginPath(); g.arc(e.x, e.y, 30, 0, Math.PI * 2); g.fill();
        g.strokeStyle = 'rgba(235,250,255,.9)'; g.lineWidth = 2;
        for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; g.beginPath(); g.moveTo(e.x + Math.cos(a) * 12, e.y + Math.sin(a) * 12); g.lineTo(e.x + Math.cos(a) * 31, e.y + Math.sin(a) * 31); g.stroke(); }
      }
    }
    if (A.crate) {
      const k = A.crate, w = W[k.type], s = 20, bob = Math.sin(t * .006) * 2;
      g.save(); g.translate(k.x, k.y + bob);
      g.globalAlpha = .3 + .15 * Math.sin(t * .01); g.fillStyle = w.color; g.beginPath(); g.arc(0, 0, s * 1.7, 0, Math.PI * 2); g.fill(); g.globalAlpha = 1;
      g.fillStyle = '#2b3138'; g.fillRect(-s, -s, s * 2, s * 2); g.strokeStyle = w.color; g.lineWidth = 4; g.strokeRect(-s + 2, -s + 2, s * 2 - 4, s * 2 - 4);
      g.font = Math.round(s * 1.3) + 'px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif';
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(w.icon, 0, 2);
      g.restore();
    }
  }

  // ---------- hooks ----------
  const origStep = stepProjectileV106;
  window.stepProjectileV106 = function (w, s, dt) {
    if (!s || !s.sp192) return origStep.apply(this, arguments);
    try { steer(s, dt); } catch (e) { console.error('[V192 steer]', e); }
    const hit = origStep.apply(this, arguments);
    try {
      if (hit) impact(s, hit.target || null);
      else if (s.life <= 0 && s.sp192 === 'cluster') impact(s, null);
    } catch (e) { console.error('[V192 impact]', e); }
    return hit;
  };
  if (typeof move === 'function') {
    const origMove = move;
    window.move = function (v, throttle) {
      if (!v || !(v.freeze192 > 0)) return origMove.apply(this, arguments);
      const args = [...arguments]; args[1] = (throttle || 0) * .3;
      const r = origMove.apply(this, args);
      if (Number.isFinite(v.v)) v.v = clampN(v.v, -30, 45);
      return r;
    };
  }
  if (typeof fire === 'function') {
    const origFire = fire;
    window.fire = function (v, k) {
      const r = origFire.apply(this, arguments);
      if (r && v && v !== player && v.freeze192 > 0 && Array.isArray(v.cool)) v.cool[k] *= 2.4;
      // AI specials go off together with a real gun/rocket shot, so they follow the enemy's own aim and sight rules
      try {
        if (r && A.on && A.ai && v && v !== player && k < 2 && v.sp192inv && player && player.alive && elapsed >= (v.spNext192 || 0) && D(v, player) < 640
          && Math.abs(wrapA(Math.atan2(player.y - v.y, player.x - v.x) - v.a)) < .6) aiLaunch(v);
      } catch (e) { console.error('[V192.1 ai special]', e); }
      return r;
    };
  }
  if (typeof startGame === 'function') {
    const origStart = startGame;
    window.startGame = function () {
      A.on = false; A.inv = {}; A.cur = null; A.crate = null; A.patches = []; A.frost = []; A.bomblets = []; A.trails = [];
      const r = origStart.apply(this, arguments);
      A.on = true; A.cool = 0; A.crateCool = 6; A.clock = 0; A.aiClock = 10; chipUpdate(true);
      try { for (const e of [player, ...enemies]) if (e) { e.sp192inv = null; e.burn192 = 0; e.freeze192 = 0; } } catch (_) {}
      return r;
    };
  }

  window.Arsenal192 = {
    step, draw,
    reward() { if (!A.on) return ''; return grant(ORDER[Math.floor(Math.random() * ORDER.length)], false); },
    give: grant, get state() { return A; }, W, ORDER
  };
})();
