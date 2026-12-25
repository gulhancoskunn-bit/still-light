/* Still Light · app: boot, URL hooks, clock, keys, service worker. */
(function () {
  'use strict';
  var SL = window.SL, t = SL.t, $ = SL.$, root = document.documentElement;

  SL.setSkyH = function () {
    var w = window.innerWidth, hh = window.innerHeight, rem = parseFloat(getComputedStyle(root).fontSize) || 16;
    var v = w >= 1100 ? hh : w >= 768 ? Math.max(300, Math.round(hh * 0.34)) : Math.max(21.5 * rem, Math.min(Math.round(hh * 0.46), 430));
    root.style.setProperty('--skyh', v + 'px');
  };

  function hooks() {
    var s = SL.doc.settings, q = SL.q;
    if (q('appearance')) s.appearance = q('appearance');
    if (q('size')) s.textSize = q('size');
    if (q('calm') === '1') s.calm = true;
    if (q('hide') === '1') s.hideAmounts = true;
    if (q('name') != null && SL.demo) s.name = q('name');
    if (q('overcast') === '1') { var d = SL.day(SL.today()); d.overcast = true; }
    if (SL.demo && (q('feel') || q('note'))) { var dn = SL.day(SL.today()); if (q('feel')) dn.feel = q('feel'); if (q('note')) dn.note = q('note'); }
    if (q('scrub')) SL.state.scrubP = SL.clamp(SL.pOf(q('scrub')), 0, 1);
    if (q('away')) SL.state.away = +q('away');
    if (q('day')) SL.state.viewDay = Math.max(0, +q('day') || 0);
    if (q('open')) SL.state.doneOpen = true;
    if (q('receipt')) SL.state.receipt = true;
    var sc = q('screen'), tab = q('tab');
    if (sc) {
      var map = { today: 'today', days: 'days', keep: 'keep', money: 'money', settings: 'settings', night: 'night' };
      if (map[sc]) { var hs = '#/' + sc + (sc === 'night' ? '/' + (q('date') || SL.addDays(SL.today(), -1)) : tab ? '/' + tab : ''); try { history.replaceState(null, '', location.pathname + location.search + hs); } catch (e) { location.hash = hs; } }
      else if (tab) { try { history.replaceState(null, '', location.pathname + location.search + '#/today/' + tab); } catch (e) { } }
    } else if (tab) {
      var place = ['week', 'month', 'back'].indexOf(tab) >= 0 ? 'days' : ['loose', 'lists', 'notes'].indexOf(tab) >= 0 ? 'keep' : 'today';
      try { history.replaceState(null, '', location.pathname + location.search + '#/' + place + '/' + tab); } catch (e) { }
    }
  }
  function afterHooks() {
    var q = SL.q, sc = q('screen');
    if (sc === 'capture') { SL.capture.open({ q: q('q') || '' }); }
    else if (q('q') && !sc) SL.capture.open({ q: q('q') });
    if (sc === 'focus') SL.focusUI.hook();
    if (sc === 'welcome') SL.welcome.open(+q('step') || 1);
    if (q('edit')) { var th = SL.thingsOn(SL.today()).filter(function (x) { return !x.done; })[0]; if (th) SL.editor.open(th.id); }
    if (q('sel')) { var m = SL.thingsOn(SL.today()).filter(function (x) { return x.at && x.title.toLowerCase().indexOf(q('sel').toLowerCase()) >= 0; })[0]; if (m) { SL.state.sel = m.id; SL.arc.render(); } }
    if (q('toast')) SL.toast(q('toast'));
    if (q('star')) SL.starLabel(+q('star') || 1);
    if (q('sort') === '1') { SL.state.sortOne = true; SL.state.skips = {}; SL.render(); }
  }

  /* the minute */
  var lastDay = null;
  function minute() {
    if (!SL.doc) return;
    var k = SL.today();
    if (lastDay && k !== lastDay) { SL.carry(); SL.doc.settings.lastOpen = k; SL.state.viewDay = 0; SL.save(); }
    lastDay = k;
    var a = document.activeElement, typing = a && /INPUT|TEXTAREA/.test(a.tagName);
    if (SL.state.scrubP != null || SL._dragging) return;
    if (SL.layer.top() || typing || (SL.focusUI && SL.focusUI.open)) SL.skyUpdate(); else SL.render();
  }
  function clock() {
    if (SL.frozen) return;
    var ms = 60000 - (SL.nowMs() % 60000) + 50;
    setTimeout(function () { minute(); clock(); }, ms);
  }
  document.addEventListener('visibilitychange', function () { if (!document.hidden && SL.doc && !SL.frozen) minute(); });

  /* keys */
  document.addEventListener('keydown', function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey || !SL.doc) return;
    var a = e.target, typing = a && (/INPUT|TEXTAREA|SELECT/.test(a.tagName) || a.isContentEditable);
    if (typing || SL.layer.top() || (SL.focusUI && SL.focusUI.open) || $('.welcome') || $('.install')) return;
    var k = e.key;
    if (k === ' ' && a && a.closest && a.closest('.row')) { var ring = a.closest('.row').querySelector('.ring'); if (ring && a !== ring && !a.matches('button.tbtn')) { e.preventDefault(); ring.click(); } return; }
    if (k === 'n' || k === 'N' || k === '/') { e.preventDefault(); SL.capture.open({}); }
    else if (k === '1' || k === 't' || k === 'T') SL.go('today');
    else if (k === '2') SL.go('days'); else if (k === '3') SL.go('keep'); else if (k === '4' && !SL.doc.settings.hidden.money) SL.go('money');
    else if (k === 'o' || k === 'O') SL.acts.overcast();
    else if (k === 'f' || k === 'F') { var now = $('#page .row.now'); SL.focusUI.start(now ? now.dataset.id : null); }
    else if (k === '?') SL.go('settings/keys');
  });

  /* service worker */
  function sw() {
    if (SL.demo || !('serviceWorker' in navigator) || location.protocol === 'file:') return;
    navigator.serviceWorker.register('./sw.js').then(function (reg) {
      function ready(w) { if (!w) return; SL._swWaiting = w; SL.toast(t('sw.new'), { label: t('sw.reload'), undo: function () { w.postMessage('skip'); }, ms: 60000 }); }
      if (reg.waiting && navigator.serviceWorker.controller) ready(reg.waiting);
      reg.addEventListener('updatefound', function () { var nw = reg.installing; if (!nw) return; nw.addEventListener('statechange', function () { if (nw.state === 'installed' && navigator.serviceWorker.controller) ready(nw); }); });
      setInterval(function () { reg.update().catch(function () { }); }, 3600000);
      document.addEventListener('visibilitychange', function () { if (!document.hidden) reg.update().catch(function () { }); });
    }).catch(function () { });
    /* A new worker took over. Reload only when one was already in charge (never on the first install), and never under someone's hands. */
    var had = !!navigator.serviceWorker.controller, re = false;
    function busy() { var a = document.activeElement; return !!(SL.layer.top() || $('.welcome') || $('.install') || (SL.focusUI && SL.focusUI.open) || (a && (/INPUT|TEXTAREA|SELECT/.test(a.tagName) || a.isContentEditable)) || SL._dragging); }
    navigator.serviceWorker.addEventListener('controllerchange', function () {
      if (!had) { had = true; return; }
      if (re) return; re = true;
      (function go() { if (busy()) { setTimeout(go, 1500); return; } SL.flush().then(function () { location.reload(); }); })();
    });
    /* ask the worker to check its shelf: another app on this address may have cleared it */
    navigator.serviceWorker.ready.then(function (reg) { if (reg.active && navigator.onLine !== false) reg.active.postMessage('heal'); }).catch(function () { });
  }
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); SL._installEvt = e; if (SL.route.place === 'settings') SL.render(); });

  /* the first sunrise, and the one after time away */
  SL.sunrise = function () {
    if (SL.calm()) return;
    var to = SL.pNow(), t0 = performance.now(), sky = $('#sky');
    SL.state.rising = true; sky.classList.add('live');
    (function fr(now) {
      var u = Math.min(1, (now - t0) / 2400), e = 1 - Math.pow(1 - u, 3.2), p = -0.1 + (to + 0.1) * e;
      var s = SL.sky.at(p, { appearance: SL.doc.settings.appearance }); SL.skyNow = s; SL.sky.paint(root, s); root.dataset.ink = s.ink;
      SL.state.scrubP = SL.clamp(p, 0, 1); SL.arc.sun(); if (p < 0) $('#sun').classList.add('under');
      if (u < 1) requestAnimationFrame(fr); else { SL.state.scrubP = null; SL.state.rising = false; sky.classList.remove('live'); SL.skyUpdate(); }
    })(t0);
  };

  function start(doc) {
    var fresh = !doc;
    SL.doc = SL.normalize(doc || SL.blank());
    if (SL.demo) {
      SL.doc = SL.blank(); var s = SL.doc.settings; s.start = '07:30'; s.doneBy = '21:30'; s.name = 'Maya'; s.firstRun = false; s.hints = { sun: 1, arc: 1 }; s.created = '2026-03-02T09:00:00.000Z';
      SL.sample(SL.doc, { history: SL.q('history') === '1' || SL.q('tab') === 'back' || SL.q('screen') === 'night' ? 'year' : 6 });
      s.lastBackup = SL.addDays(SL.today(), -3); s.lastOpen = SL.today();
      if (SL.q('empty') === '1') { SL.doc = SL.blank(); SL.doc.settings.firstRun = false; SL.doc.settings.hints = { sun: 1 }; }
    }
    var s2 = SL.doc.settings, today = SL.today();
    if (!SL.demo && s2.lastOpen && !s2.firstRun) { var gap = SL.diffDays(s2.lastOpen, today); if (gap >= 3) SL.state.away = gap; }
    SL.carry(); lastDay = today;
    if (!s2.firstRun) s2.lastOpen = today;
    hooks();
    SL.sky.grain(); SL.setSkyH(); SL.arc.bind();
    SL._booted = true; SL.onHash();
    root.classList.add('ready');
    if (!SL.demo) SL.save();
    afterHooks();
    if (s2.firstRun && !SL.demo) {
      var go = function () { SL.welcome.open(); };
      var skip = false; try { skip = sessionStorage.getItem('sl.ins') === '1'; } catch (e) { }
      if (SL.isIOSBrowser() && !skip) SL.installCard(go); else go();
    } else {
      if (SL.q('ios') === '1' && SL.demo) SL.installCard(function () { });
      if (SL.state.away && !SL.still) SL.sunrise();
      if (s2.focusRun && !SL.q('screen')) SL.focusUI.resume();
      try { if (!SL.demo && navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) { }
      /* a gentle backup nudge, once a fortnight */
      if (!SL.demo && s2.created && SL.diffDays(SL.key(new Date(s2.created)), today) >= 14) {
        var lb = s2.lastBackup, asked = s2.backupAsked;
        if ((!lb || SL.diffDays(lb, today) >= 14) && (!asked || SL.diffDays(asked, today) >= 14)) { s2.backupAsked = today; SL.save(); setTimeout(function () { SL.toast(t('backup.nudge'), { label: t('backup.nudge.go'), undo: function () { SL.go('settings/main'); }, ms: 9000 }); }, 2500); }
      }
    }
    if (SL.storeMode === 'memory' && !SL.demo && SL.q('nostore') !== 'quiet') setTimeout(function () { SL.toast(t('store.fail'), { ms: 9000 }); }, 1200);
    clock(); sw();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { SL.setSkyH(); SL.render(); root.classList.add('fonts'); });
  }
  /* When the planner cannot be opened or drawn: a plain screen that keeps the data reachable. */
  SL.rescue = function (raw, why) {
    var d = document, old = d.getElementById('rescue'); if (old) old.remove();
    var box = d.createElement('div'); box.id = 'rescue'; box.setAttribute('role', 'alert');
    box.style.cssText = 'position:fixed;inset:0;z-index:998;overflow:auto;background:#0E1734;color:#F1ECE0;display:flex;flex-direction:column;justify-content:center;align-items:flex-start;gap:.75rem;padding:2rem 1.5rem;font:500 1rem/1.5 system-ui,-apple-system,sans-serif';
    function el(tag, text, css) { var x = d.createElement(tag); x.textContent = text; if (css) x.style.cssText = css; box.appendChild(x); return x; }
    var BTN = 'font:600 1rem/1 system-ui,-apple-system,sans-serif;border-radius:999px;min-height:48px;padding:0 1.5rem;cursor:pointer;';
    el('h1', t(raw ? 'rescue.title' : 'rescue.open.title'), 'font:400 1.75rem/1.2 Georgia,serif;margin:0');
    el('p', t(raw ? 'rescue.say' : 'rescue.open.say'), 'margin:0 0 .75rem;opacity:.9;max-width:28rem');
    el('button', t('rescue.again'), BTN + 'color:#0E1734;background:#F7934E;border:0').onclick = function () { location.reload(); };
    if (raw) el('button', t('rescue.save'), BTN + 'color:#F1ECE0;background:none;border:1.5px solid #F1ECE0').onclick = function () {
      var name = 'still-light-backup-' + SL.key(new Date()) + '.json', a = d.createElement('a');
      a.href = URL.createObjectURL(new Blob([JSON.stringify({ app: 'still-light', v: 1, saved: new Date().toISOString(), doc: raw })], { type: 'application/json' })); a.download = name; d.body.appendChild(a); a.click(); setTimeout(function () { a.remove(); }, 2000);
    };
    var lab = el('label', t('rescue.open'), BTN + 'display:inline-flex;align-items:center;color:#F1ECE0;background:none;border:1.5px solid #F1ECE0');
    var inp = d.createElement('input'); inp.type = 'file'; inp.accept = '.json,application/json'; inp.style.cssText = 'position:absolute;opacity:0;width:1px;height:1px'; lab.appendChild(inp);
    var msg = el('p', '', 'margin:0;min-height:1.5rem'); msg.setAttribute('aria-live', 'polite');
    inp.onchange = function () {
      var f = inp.files && inp.files[0]; if (!f) return; var rd = new FileReader();
      rd.onerror = function () { msg.textContent = t('backup.bad'); };
      rd.onload = function () {
        var o = null; try { o = JSON.parse(rd.result); } catch (e) { }
        if (!o || o.app !== 'still-light' || !o.doc || typeof o.doc !== 'object') { msg.textContent = t('backup.bad'); return; }
        var nd; try { nd = SL.normalize(o.doc); nd.settings.firstRun = false; nd.settings.focusRun = null; nd.rev = Math.max(+nd.rev || 0, raw && +raw.rev || 0) + 1; } catch (e) { msg.textContent = t('backup.bad'); return; }
        SL.store.write(nd).then(function (ok) { if (ok) location.reload(); else msg.textContent = t('store.fail'); });
      };
      rd.readAsText(f);
    };
    if (why && SL.q('debug') === '1') el('pre', String(why && why.stack || why), 'font-size:.75rem;white-space:pre-wrap;opacity:.7');
    d.body.appendChild(box); root.classList.add('ready');
  };
  function boot(doc) {
    if (!doc && SL.store.openFailed) { SL.rescue(null); return; }
    var raw = null; try { raw = doc ? JSON.parse(JSON.stringify(doc)) : null; } catch (e) { }
    try { start(doc); } catch (e) { try { console.error(e); } catch (x) { } SL.demo = true; /* nothing may be written over the saved copy now */ SL.rescue(raw || {}, e); }
  }
  SL._boot = boot;
  if (SL.demo) boot(null);
  else SL.store.load().then(boot, function () { boot(null); });
})();
