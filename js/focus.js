/* Still Light · focus: a small sunset. */
(function () {
  'use strict';
  var SL = window.SL, h = SL.h, t = SL.t, $ = SL.$;
  var F = SL.focusUI = { open: false }, el = null, timer = null, lock = null, stage = 'pick', cur = null, endInfo = null;
  function run() { return SL.doc.settings.focusRun; }
  function elapsedMs(r) { return (r.pausedAt || Date.now()) - r.start - (r.paused || 0); }
  function wake(on) {
    try {
      if (on && navigator.wakeLock && !lock) navigator.wakeLock.request('screen').then(function (l) { lock = l; l.addEventListener('release', function () { lock = null; }); }).catch(function () { });
      if (!on && lock) { lock.release(); lock = null; }
    } catch (e) { }
  }
  document.addEventListener('visibilitychange', function () { if (!document.hidden && F.open && stage === 'run') { wake(true); tick(); } });

  F.start = function (id) {
    var th = id ? SL.thing(id) : null;
    cur = { id: th ? th.id : null, title: th ? th.title : t('focus.any'), mins: SL.doc.settings.focusLen || 25 };
    if (SL.layer.top()) SL.layer.close(true);
    stage = 'pick'; mount();
  };
  F.resume = function () { var r = run(); if (!r) return; cur = { id: r.id, title: r.title, mins: r.mins }; stage = 'run'; mount(); };
  F.close = function () {
    if (stage === 'run' && run()) { stop(true); return; }
    unmount();
  };
  function unmount() { clearInterval(timer); timer = null; wake(false); if (el) el.remove(); el = null; F.open = false; document.documentElement.style.overflow = ''; SL.render(); }
  function mount() {
    if (!el) { el = document.createElement('div'); el.className = 'focus'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', t('focus.name')); document.body.appendChild(el); }
    F.open = true; document.documentElement.style.overflow = 'hidden';
    draw();
    clearInterval(timer);
    if (stage === 'run') { wake(true); timer = setInterval(tick, 250); tick(); }
    setTimeout(function () { var b = el && (el.querySelector('[autofocus]') || el.querySelector('button')); if (b) try { b.focus(); } catch (e) { } }, 60);
  }
  function paint(frac) {
    var pp = 0.72 + 0.32 * SL.clamp(frac, 0, 1), s = SL.sky.at(pp, {});
    SL.sky.paint(el, s);
  }
  function fmt(ms) { var s = Math.max(0, Math.ceil(ms / 1000)), m = Math.floor(s / 60); return m + ':' + SL.pad(s % 60); }
  function draw() {
    var hook = SL.q('left');
    if (stage === 'pick') {
      paint(0);
      var lens = [10, 25, 45], custom = lens.indexOf(cur.mins) < 0;
      el.innerHTML = h`<div class="grain"></div><button class="tbtn focus-close" data-act="focusClose"><u>${t('close')}</u></button>
        <div class="focus-pick"><p class="ft">${cur.title}</p>
        <div class="words" role="group" aria-label="${t('focus.len')}" style="margin:1rem 0 1.25rem">${lens.map(function (n) { return h`<button data-act="focusLen" data-n="${n}" aria-pressed="${cur.mins === n}">${n}</button>`; })}<button data-act="focusOther" aria-pressed="${custom}">${custom ? cur.mins : t('focus.other')}</button><span style="opacity:.8;align-self:center;font-size:.875rem">${t('focus.minutes')}</span></div>
        <button class="fbtn" data-act="focusBegin" autofocus>${t('focus.begin')}</button>
        <p class="small">${t('focus.keep')}</p></div>`.s;
      return;
    }
    if (stage === 'end') {
      paint(1);
      el.innerHTML = h`<div class="grain"></div><div class="focus-ground" style="top:78%"></div>
        <div class="focus-end"><p class="big">${endInfo.early ? t('focus.stopped', { n: endInfo.mins, unit: endInfo.mins === 1 ? 'minute' : 'minutes' }) : t('focus.done', { n: endInfo.mins })}</p>
        <div class="btns">${cur.id && !endInfo.ticked ? h`<button class="tbtn" data-act="focusTick" autofocus><u>${t('focus.tick')}</u></button>` : ''}<button class="tbtn" data-act="focusClose"><u>${t(cur.id ? 'focus.keepit' : 'close')}</u></button><button class="tbtn" data-act="focusAgain"><u>${t('focus.again')}</u></button></div></div>`.s;
      return;
    }
    var r = run();
    el.innerHTML = h`<div class="grain"></div><div class="focus-sun" id="fsun"></div>
      <div class="focus-time" id="ftime" role="timer" aria-live="off"></div>
      <div class="gnomon"></div>
      <div class="focus-ground"><div class="gshadow" id="fshadow" style="top:0"></div><p class="ftitle">${cur.title}</p>
      <div class="words"><button data-act="focusPause" id="fpause">${t(r && r.pausedAt ? 'focus.resume' : 'focus.pause')}</button><button data-act="focusAdd">${t('focus.add5')}</button><button data-act="focusStop">${t('focus.stop')}</button></div></div>`.s;
    tick();
  }
  function tick() {
    if (!el || stage !== 'run') return;
    var r = run(), total, left, hook = SL.q('left');
    if (hook) { total = (+SL.q('focus') || 25) * 60000; var a = hook.split(':'); left = ((+a[0]) * 60 + (+a[1] || 0)) * 1000; }
    else { if (!r) return; total = r.mins * 60000; left = total - elapsedMs(r); }
    var frac = SL.clamp(1 - left / total, 0, 1), H = el.clientHeight;
    paint(frac);
    var sun = $('#fsun'), y = H * 0.42 + (H * 0.36 + 62) * frac;
    if (sun) sun.style.transform = 'translate3d(0,' + y.toFixed(1) + 'px,0)';
    var ft = $('#ftime'); if (ft) { var txt = fmt(left); if (ft._t !== txt) { ft._t = txt; ft.innerHTML = SL.esc(txt) + (r && r.pausedAt ? '<small>' + SL.esc(t('focus.paused')) + '</small>' : ''); ft.setAttribute('aria-label', t('focus.left', { time: txt })); } }
    var sh = $('#fshadow'); if (sh) sh.style.transform = 'skewX(-52deg) scaleY(' + (0.5 + 2.1 * frac).toFixed(2) + ')';
    if (left <= 0 && !hook) finish(false);
  }
  function log(mins) {
    if (mins <= 0) return;
    var d = SL.day(SL.today()); d.focus = (d.focus || 0) + mins;
    if (cur.id) { var th = SL.thing(cur.id); if (th) { th = SL.realize(th); cur.id = th.id; th.focus = (th.focus || 0) + mins; d.stars.forEach(function (s) { if (s.id === th.id) s.focus = th.focus; }); } }
  }
  function finish(early) {
    var r = run(); if (!r) return;
    var mins = early ? Math.floor(elapsedMs(r) / 60000 + 0.5) : r.mins;
    if (early && elapsedMs(r) < 30000) mins = 0;
    SL.doc.settings.focusRun = null; log(mins); SL.save();
    clearInterval(timer); timer = null; wake(false);
    if (early && mins === 0) { unmount(); return; }
    endInfo = { mins: mins, early: early }; stage = 'end'; draw();
    if (!early) { SL.sound.play('end'); SL.buzz([12, 60, 12]); }
    SL.say(el.querySelector('.big').textContent);
    setTimeout(function () { var b = el && el.querySelector('button'); if (b) try { b.focus(); } catch (e) { } }, 60);
  }
  function stop() { finish(true); }
  SL.acts.focusClose = function () { if (stage === 'run') stop(); else unmount(); };
  SL.acts.focusLen = function (b) { cur.mins = +b.dataset.n; draw(); };
  SL.acts.focusOther = function () {
    SL.layer.open({ cls: 'small', label: t('focus.len'), render: function () { return h`<div class="layer-top"><h2 class="layer-title">${t('focus.howlong')}</h2></div><div class="field"><label for="fo">${t('focus.minutes')}</label><div class="ctl"><input id="fo" class="uline num" type="number" inputmode="numeric" min="1" max="180" value="${cur.mins}" data-fk="fo" autofocus data-onkeydown="focusOtherKey"></div></div><div class="cap-foot"><span></span><button class="fbtn" data-act="focusOtherOk">${t('done')}</button></div>`; } });
  };
  SL.acts.focusOtherKey = function (i, e) { if (e.key === 'Enter') SL.acts.focusOtherOk(); };
  SL.acts.focusOtherOk = function () { var v = Math.round(+$('#fo').value); if (v >= 1 && v <= 180) cur.mins = v; SL.layer.close(); draw(); };
  SL.acts.focusBegin = function () {
    SL.doc.settings.focusLen = cur.mins;
    SL.doc.settings.focusRun = { id: cur.id, title: cur.title, mins: cur.mins, start: Date.now(), paused: 0, pausedAt: null };
    SL.save(); SL.sound.play('capture'); stage = 'run'; mount();
  };
  SL.acts.focusPause = function () {
    var r = run(); if (!r) return;
    if (r.pausedAt) { r.paused = (r.paused || 0) + (Date.now() - r.pausedAt); r.pausedAt = null; } else r.pausedAt = Date.now();
    SL.save(); var b = $('#fpause'); if (b) b.textContent = t(r.pausedAt ? 'focus.resume' : 'focus.pause'); var ft = $('#ftime'); if (ft) ft._t = null; tick();
  };
  SL.acts.focusAdd = function () { var r = run(); if (!r) return; r.mins += 5; cur.mins = r.mins; SL.save(); tick(); SL.say(t('focus.added')); };
  SL.acts.focusStop = function () { stop(); };
  SL.acts.focusTick = function () { var th = cur.id && SL.thing(cur.id); if (th && !th.done) { SL.tick(th, true); SL.save(); SL.sound.play('tick'); } unmount(); };
  SL.acts.focusAgain = function () { stage = 'pick'; draw(); };
  /* keep keyboard focus inside while open */
  document.addEventListener('keydown', function (e) {
    if (!F.open || !el || e.key !== 'Tab' || SL.layer.top()) return;
    var f = SL.$$('button', el); if (!f.length) return;
    if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    else if (!el.contains(document.activeElement)) { e.preventDefault(); f[0].focus(); }
  });
  /* screenshot hook: &screen=focus&focus=25&left=18:24 */
  F.hook = function () {
    var th = SL.thingsOn(SL.today()).filter(function (x) { return !x.done; })[0];
    cur = { id: th ? th.id : null, title: th ? th.title : t('focus.any'), mins: +SL.q('focus') || 25 };
    if (SL.q('left')) { stage = 'run'; SL.doc.settings.focusRun = { id: cur.id, title: cur.title, mins: cur.mins, start: Date.now(), paused: 0, pausedAt: null }; mount(); clearInterval(timer); tick(); }
    else if (SL.q('focus') === 'end') { cur.mins = 25; endInfo = { mins: 25, early: false }; stage = 'end'; mount(); }
    else { stage = 'pick'; mount(); }
  };
})();
