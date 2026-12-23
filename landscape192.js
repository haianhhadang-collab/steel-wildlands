// V192.1: play in landscape on phones. When a battle starts on a touch device the game asks for
// fullscreen and locks the screen to landscape (Android Chrome / installed PWA). Where the browser
// cannot lock (iPhone Safari), a "turn your phone" card pauses the battle while the phone is upright;
// it closes by itself when the phone is turned, or with "Keep portrait".
(function () {
  'use strict';
  if (!matchMedia('(pointer: coarse)').matches) return;
  const L = (vi, en) => (typeof tr === 'function' ? tr(vi, en) : en);
  const portrait = () => innerHeight > innerWidth * 1.05;
  let keepPortrait = false, pausedByUs = false;
  try { keepPortrait = sessionStorage.getItem('steel.keepPortrait192') === '1'; } catch (_) {}

  async function lockLandscape() {
    try {
      const el = document.documentElement;
      if (!document.fullscreenElement && !document.webkitFullscreenElement) {
        const fn = el.requestFullscreen || el.webkitRequestFullscreen;
        if (fn) await fn.call(el, { navigationUI: 'hide' });
      }
    } catch (_) {}
    try { if (screen.orientation && screen.orientation.lock) await screen.orientation.lock('landscape'); } catch (_) {}
    setTimeout(check, 400);
  }

  const card = document.createElement('div');
  card.id = 'rotate192'; card.hidden = true; card.setAttribute('role', 'dialog');
  card.innerHTML = '<div class="phone192" aria-hidden="true">📱</div><p class="t192"></p><div class="row192"><button type="button" class="turn192"></button><button type="button" class="keep192"></button></div>';
  document.body.appendChild(card);
  const text = () => {
    card.querySelector('.t192').textContent = L('Xoay ngang điện thoại để chơi', 'Turn your phone sideways to play');
    card.querySelector('.turn192').textContent = L('Xoay màn hình', 'Rotate screen');
    card.querySelector('.keep192').textContent = L('Chơi màn dọc', 'Keep portrait');
  };
  const on = (sel, fn) => { const b = card.querySelector(sel); b.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); fn(); }); };
  on('.turn192', () => { lockLandscape(); });
  on('.keep192', () => { keepPortrait = true; try { sessionStorage.setItem('steel.keepPortrait192', '1'); } catch (_) {} hide(); });

  function hide() {
    if (card.hidden) return;
    card.hidden = true;
    if (pausedByUs && state === 'pause' && typeof closeModal === 'function') { try { closeModal(); } catch (_) {} }
    pausedByUs = false;
  }
  function check() {
    const want = !keepPortrait && portrait() && (state === 'play' || (state === 'pause' && pausedByUs));
    if (!want) { hide(); return; }
    if (card.hidden) {
      text(); card.hidden = false;
      if (state === 'play' && typeof pauseGame === 'function') { try { pauseGame(); pausedByUs = state === 'pause'; } catch (_) {} }
    }
  }
  addEventListener('resize', () => setTimeout(check, 120));
  if (screen.orientation) screen.orientation.addEventListener?.('change', () => setTimeout(check, 120));
  setInterval(check, 700);

  if (typeof startGame === 'function') {
    const orig = startGame;
    window.startGame = function () { if (portrait() && !keepPortrait) lockLandscape(); return orig.apply(this, arguments); };
  }
})();
