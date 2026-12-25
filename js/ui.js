/* Still Light · ui: router, render loop, layers, toast, undo, gestures on rows. */
(function () {
  'use strict';
  var SL = window.SL, h = SL.h, t = SL.t;
  var $ = SL.$ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = SL.$$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var root = document.documentElement;
  SL.acts = {}; SL.views = {}; SL.after = {};
  SL.state = { scrubP: null, viewDay: 0, sel: null, weekOff: 0, monthOff: 0, openBand: null, doneOpen: false, away: 0, noteFilter: 'all', noteQ: '', receipt: false, sortOne: false, yearSel: null };
  SL.route = { place: 'today', tab: null, arg: null };

  /* ---------- router ---------- */
  var TABS = { today: ['things', 'rhythms'], days: ['week', 'month', 'back'], keep: ['loose', 'lists', 'notes'], settings: ['main', 'limits', 'how', 'keys', 'about'] };
  SL.parseHash = function (hs) {
    var a = (hs || '').replace(/^#\/?/, '').split('/'), place = a[0] || 'today', r = { place: place, tab: null, arg: null };
    if (place === 'night') { r.arg = /^\d{4}-\d\d-\d\d$/.test(a[1] || '') ? a[1] : SL.addDays(SL.today(), -1); return r; }
    if (place === 'note') { r.arg = a[1] || null; return r; }
    if (!SL.views[place]) { r.place = 'today'; place = 'today'; }
    var hid = SL.doc.settings.hidden;
    if (place === 'money' && hid.money) r.place = place = 'today';
    var tabs = TABS[place];
    if (tabs) {
      r.tab = tabs.indexOf(a[1]) >= 0 ? a[1] : (SL.state['tab_' + place] || tabs[0]);
      if (place === 'days' && r.tab === 'back' && hid.back) r.tab = 'week';
      if (place === 'today' && r.tab === 'rhythms' && hid.rhythms) r.tab = 'things';
      if (place !== 'settings') SL.state['tab_' + place] = r.tab;
    }
    return r;
  };
  SL.go = function (path, replace) {
    var hs = '#/' + path.replace(/^#?\/?/, '');
    if (location.hash === hs) { onHash(); return; }
    if (replace) { try { history.replaceState(null, '', location.pathname + location.search + hs); } catch (e) { location.hash = hs; return; } onHash(); }
    else location.hash = hs;
  };
  function onHash() {
    var prev = SL.route.place + '/' + SL.route.tab + '/' + SL.route.arg;
    SL.route = SL.parseHash(location.hash);
    if (SL.route.place !== 'today') { SL.state.viewDay = 0; SL.state.scrubP = null; }
    SL.render();
    if (prev !== SL.route.place + '/' + SL.route.tab + '/' + SL.route.arg) { window.scrollTo(0, 0); var pg = $('#page'); if (pg && SL._booted) { pg.setAttribute('tabindex', '-1'); } }
  }
  window.addEventListener('hashchange', function () { if (SL._booted) onHash(); });
  SL.onHash = onHash;

  /* ---------- render ---------- */
  function keepInputs(el) {
    var out = {}, a = document.activeElement;
    $$('[data-fk]', el).forEach(function (i) {
      out[i.dataset.fk] = { v: i.value, f: i === a, s: i.selectionStart, e: i.selectionEnd };
    });
    return out;
  }
  function restoreInputs(el, kept) {
    $$('[data-fk]', el).forEach(function (i) {
      var k = kept[i.dataset.fk]; if (!k) return;
      if (!i.hasAttribute('data-nokeep')) i.value = k.v;
      if (k.f) { i.focus({ preventScroll: true }); try { i.setSelectionRange(k.s, k.e); } catch (e) { } }
    });
  }
  /* A redraw must not drop keyboard focus on the floor. Remember where it was, and put it back or on the nearest thing. */
  function focusKey() {
    var a = document.activeElement, app = $('#app'); if (!a || a === document.body || !app || !app.contains(a) || a.closest('#layers')) return null;
    if (a.dataset.fk) return null;
    var zone = a.closest('#page') ? '#page' : a.closest('#bar') ? '#bar' : a.closest('#topnav') ? '#topnav' : null; if (!zone) return null;
    var row = a.closest('[data-id]'), rows = $$('#page [data-id]');
    return { zone: zone, id: a.id, row: row ? row.dataset.id : null, idx: row ? rows.indexOf(row) : -1, act: a.dataset.act || '', v: a.dataset.to || a.dataset.tab || a.dataset.v || '', cls: a.classList[0] || '' };
  }
  function focusBack(k) {
    if (!k) return; var a = document.activeElement; if (a && a !== document.body && document.contains(a)) return;
    var z = $(k.zone), el = null; if (!z) return;
    function inRow(row) { return row ? (k.act && $('[data-act="' + k.act + '"]', row)) || $('button, [tabindex="0"]', row) : null; }
    if (k.id) el = document.getElementById(k.id);
    if (!el && k.row) { var rr = $$('[data-id]', z).filter(function (x) { return x.dataset.id === k.row; })[0]; el = inRow(rr); }
    if (!el && k.idx >= 0) { var all = $$('#page [data-id]'); el = inRow(all[Math.min(k.idx, all.length - 1)]); }
    if (!el && k.act) el = $$('[data-act="' + k.act + '"]', z).filter(function (x) { return (x.dataset.to || x.dataset.tab || x.dataset.v || '') === k.v; })[0];
    if (!el) { el = $('#page'); el.setAttribute('tabindex', '-1'); }
    try { el.focus({ preventScroll: true }); } catch (e) { }
  }
  /* while something is open on top, the app behind it is out of reach of Tab and of screen readers */
  SL.inertSync = function () {
    var over = !!($('.welcome') || $('.install') || $('#rescue') || $('body > .focus') || $('#layers .layer:not(.out)'));
    ['#sky', '#band', '#sheet', '#bar', '.cap-float'].forEach(function (q) { var el = $(q); if (!el) return; if (over) el.setAttribute('inert', ''); else el.removeAttribute('inert'); });
  };
  try { var mo = new MutationObserver(function () { SL.inertSync(); }); mo.observe(document.body, { childList: true }); document.addEventListener('DOMContentLoaded', function () { var L = $('#layers'); if (L) mo.observe(L, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] }); }); if ($('#layers')) mo.observe($('#layers'), { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] }); } catch (e) { }
  SL.navHtml = function (bar) {
    var r = SL.route, hid = SL.doc.settings.hidden;
    var cur = r.place === 'night' ? 'days' : r.place === 'note' ? 'keep' : r.place;
    function tab(p) { return h`<button class="tab" data-act="go" data-to="${p}" ${cur === p ? SL.raw('aria-current="page"') : ''}>${t('nav.' + p)}</button>`; }
    if (bar) return h`${tab('today')}${tab('days')}<button class="cap" data-act="capture" aria-label="${t('cap.open')}"></button>${tab('keep')}${hid.money ? SL.raw('<span></span>') : tab('money')}`;
    return h`${tab('today')}${tab('days')}${tab('keep')}${hid.money ? '' : tab('money')}<span class="sp"></span><button class="tab" data-act="go" data-to="settings" ${cur === 'settings' ? SL.raw('aria-current="page"') : ''}>${t('nav.settings')}</button>`;
  };
  SL.render = function () {
    if (!SL.doc) return;
    if (SL._dragging) { SL._renderLater = true; return; }
    var r = SL.route, s = SL.doc.settings;
    root.dataset.place = r.place; root.dataset.size = s.textSize || 'M';
    root.classList.toggle('calm', !!SL.calm() && !SL.still); root.classList.toggle('still', !!SL.still); root.classList.toggle('frozen', !!SL.frozen);
    if (SL.q('full') === '1') root.dataset.full = '1';
    root.classList.toggle('widepage', r.place === 'days' && (r.tab === 'week' || r.tab === 'back'));
    SL.setSkyH && SL.setSkyH();
    SL.skyUpdate();
    $('#bar').innerHTML = SL.navHtml(true).s;
    $('#topnav').innerHTML = SL.navHtml(false).s;
    /* ticked groceries clear when you leave the lists */
    var here = r.place + '/' + (r.tab || ''), was = SL._here; SL._here = here;
    if (was && was !== here && /^keep\/(lists|loose|)$/.test(was) && !(r.place === 'keep' && r.tab !== 'notes') && SL.clearGroceries) SL.clearGroceries();
    var page = $('#page'), kept = keepInputs(page), fkey = focusKey();
    var view = SL.views[r.place] || SL.views.today;
    page.className = 'page' + (r.place === 'days' && (r.tab === 'week' || r.tab === 'back') ? ' wide' : '');
    page.innerHTML = view(r).s;
    restoreInputs(page, kept);
    if (SL.after[r.place]) SL.after[r.place](r);
    focusBack(fkey);
    SL.bandCheck();
    if (SL.layer.top() && SL.layer.top().live) SL.layer.refresh();
  };
  SL.bandCheck = function () {
    var on = SL.route.place !== 'today' || window.scrollY > (parseFloat(getComputedStyle(root).getPropertyValue('--skyh')) || 380) - 84;
    root.classList.toggle('show-band', on);
  };
  window.addEventListener('scroll', function () { SL.bandCheck(); }, { passive: true });

  /* ---------- sky update (colours, sun, band, sentence) ---------- */
  SL.skyUpdate = function () {
    var p = SL.state.scrubP != null ? SL.state.scrubP : SL.pNow();
    var oc = !!SL.dayPeek(SL.today()).overcast && SL.state.scrubP == null;
    var s = SL.sky.at(p, { overcast: oc, appearance: SL.doc.settings.appearance });
    SL.skyNow = s;
    SL.sky.paint(root, s);
    root.dataset.ink = s.ink; root.dataset.overcast = oc ? '1' : '0';
    root.style.setProperty('--shx', (p >= 0 && p <= 1 ? Math.round(-Math.cos(Math.PI * p) * 10) : 0) + 'px');
    var m = $('meta[name="theme-color"]'); if (m) m.setAttribute('content', s.top);
    var pn = SL.pNow(), dot = $('#band .dot');
    if (dot) {
      var bw = $('#band').clientWidth, g = parseFloat(getComputedStyle(root).getPropertyValue('--gut')) * parseFloat(getComputedStyle(root).fontSize) || 24;
      dot.style.left = (g + SL.clamp(pn, 0, 1) * (bw - 2 * g)) + 'px'; dot.style.opacity = pn < 0 || pn > 1 ? 0 : 1;
      $('#band .bl').textContent = SL.lightLeftShort();
    }
    if (SL.arc) SL.arc.render();
    if (SL.skyText) SL.skyText();
  };
  SL.lightLeftShort = function () {
    var p = SL.pNow(), span = SL.spanMin();
    if (p < 0) return t('band.before', { time: SL.fmtTime(SL.startMin()) });
    if (p > 1) return t('band.night');
    return t('band.left', { dur: SL.fmtDur((1 - p) * span) });
  };

  /* ---------- live region, toast, undo ---------- */
  SL.say = function (msg) { var l = $('#live'); if (l) { l.textContent = ''; setTimeout(function () { l.textContent = msg; }, 30); } };
  var toastTimer = null;
  SL.toast = function (msg, o) {
    o = o || {};
    var el = $('#toast'); if (!el) return;
    el.innerHTML = h`<span>${msg}</span>${o.undo ? h`<button data-act="toastUndo"><u>${o.label || t('undo')}</u></button>` : ''}`.s;
    SL._toastUndo = o.undo || null; SL._toastSnap = false;
    el.classList.add('on'); SL.say(msg);
    clearTimeout(toastTimer);
    if (!SL.frozen) toastTimer = setTimeout(function () { el.classList.remove('on'); SL._toastUndo = null; }, o.ms || (o.undo ? 8000 : 3200));
  };
  SL.acts.toastUndo = function () { var u = SL._toastUndo; $('#toast').classList.remove('on'); SL._toastUndo = null; if (u) u(); };
  /* Undo puts back the whole planner as it was. So the offer is withdrawn the moment anything else is saved: nothing typed since can be erased by it. */
  SL.withUndo = function (msg, fn, quiet) {
    var snap = JSON.stringify(SL.doc);
    fn(); SL.save(); SL.render();
    if (!quiet) SL.snapToast(msg, snap);
  };
  SL.snapToast = function (msg, snap, o) {
    o = o || {}; o.undo = function () { SL.doc = SL.normalize(JSON.parse(snap)); SL.save(); SL.render(); SL.say(t('undone')); };
    SL.toast(msg, o);
    SL._toastSnap = true;
  };
  SL._onSave = function () {
    if (!SL._toastSnap) return;
    SL._toastSnap = false; SL._toastUndo = null; var el = $('#toast'); if (el) { var b = el.querySelector('button'); if (b) b.remove(); clearTimeout(toastTimer); toastTimer = setTimeout(function () { el.classList.remove('on'); }, 1200); }
  };

  /* ---------- layers ---------- */
  var stack = [];
  SL.layer = {
    top: function () { return stack[stack.length - 1]; },
    open: function (o) {
      var el = document.createElement('div');
      el.className = 'layer ' + (o.cls || '');
      el.innerHTML = '<div class="layer-back" data-act="layerClose"></div><div class="layer-card" role="dialog" aria-modal="true" tabindex="-1"></div>';
      if (o.label) el.lastChild.setAttribute('aria-label', o.label);
      o.el = el; o.prevFocus = document.activeElement;
      $('#layers').appendChild(el); stack.push(o);
      SL.layer.refresh(true);
      var f = $('[autofocus]', el) || el.lastChild; setTimeout(function () { try { f.focus({ preventScroll: true }); } catch (e) { } }, 40);
      root.style.overflow = 'hidden';
      return o;
    },
    refresh: function (first) {
      var o = SL.layer.top(); if (!o) return;
      var card = o.el.lastChild, kept = first ? {} : keepInputs(card), st = card.scrollTop;
      card.innerHTML = o.render().s; restoreInputs(card, kept); card.scrollTop = st;
      if (o.after) o.after(card);
    },
    close: function (all) {
      var top = stack[stack.length - 1]; if (!top) return;
      /* anything still being typed is taken first: Esc, Done and a tap outside all keep it */
      try { $$('.ttxt', top.el).forEach(function (i) { if (SL.acts.timeTxt && i.value.trim() !== (i.dataset.v ? SL.fmtTime(i.dataset.v) : '')) SL.acts.timeTxt(i); }); var a = document.activeElement; if (a && top.el.contains(a) && /INPUT|TEXTAREA/.test(a.tagName)) a.blur(); } catch (e) { }
      var o = stack.pop(); if (!o) return;
      if (o.onClose) o.onClose();
      var el = o.el;
      if (SL.calm()) el.remove(); else { el.classList.add('out'); setTimeout(function () { el.remove(); }, 290); }
      if (!stack.length) root.style.overflow = '';
      try { if (o.prevFocus && document.contains(o.prevFocus)) o.prevFocus.focus({ preventScroll: true }); } catch (e) { }
      if (all) while (stack.length) SL.layer.close();
    }
  };
  SL.acts.layerClose = function () { SL.layer.close(); SL.render(); };
  /* a small menu of words */
  SL.menu = function (title, items) {
    SL.layer.open({
      cls: 'small', label: title,
      render: function () {
        return h`<div class="menu">${title ? h`<p class="mt">${title}</p>` : ''}${items.map(function (it, i) { return h`<button data-act="menuPick" data-i="${i}" ${i === 0 ? SL.raw('autofocus') : ''}>${it.label}</button>`; })}</div>`;
      }, items: items
    });
  };
  SL.acts.menuPick = function (el) { var o = SL.layer.top(), it = o.items[+el.dataset.i]; SL.layer.close(); if (it && it.fn) it.fn(); };

  /* ---------- events ---------- */
  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-act]'); if (!el || el.disabled) return;
    if (SL._swallowClick) { SL._swallowClick = false; e.preventDefault(); return; }
    var fn = SL.acts[el.dataset.act]; if (fn) { fn(el, e); }
  });
  SL.acts.go = function (el) { SL.go(el.dataset.to); };
  SL.acts.tab = function (el) { SL.go(SL.route.place + '/' + el.dataset.tab, true); };
  ['input', 'change', 'keydown', 'focusout'].forEach(function (type) {
    document.addEventListener(type, function (e) {
      var el = e.target; if (!el.dataset) return;
      var name = el.dataset['on' + type]; if (name && SL.acts[name]) SL.acts[name](el, e);
    }, type === 'focusout');
  });
  /* focus trap and Escape */
  document.addEventListener('keydown', function (e) {
    var o = SL.layer.top();
    if (e.key === 'Escape') {
      if (SL.focusUI && SL.focusUI.open) { SL.focusUI.close(); return; }
      if (o) { SL.layer.close(); SL.render(); return; }
      if (SL.state.sel) { SL.state.sel = null; SL.arc.render(); }
      return;
    }
    if (e.key === 'Tab' && o) {
      var f = $$('button, [href], input, textarea, select, [tabindex]:not([tabindex="-1"])', o.el.lastChild).filter(function (x) { return !x.disabled && x.offsetParent !== null; });
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      else if (!o.el.contains(document.activeElement)) { e.preventDefault(); first.focus(); }
    }
  });

  /* ---------- row gestures: swipe (touch), drag to the arc or to another day ---------- */
  var g = null;
  function ghostAt(x, y, text) {
    var el = $('.ghost'); if (!el) { el = document.createElement('div'); el.className = 'ghost'; document.body.appendChild(el); }
    el.textContent = text; el.style.transform = 'translate(' + x + 'px,' + y + 'px) translate(-50%, -160%)';
  }
  function dropTarget(x, y) {
    var sky = $('#sky');
    if (sky && sky.getClientRects().length && SL.route.place === 'today' && SL.arc && SL.state.viewDay >= 0) {
      var r = sky.getBoundingClientRect(), sh = $('#sheet').getBoundingClientRect(), under = window.innerWidth < 1100 && y > sh.top;
      if (!under && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom - 20) { var p = SL.arc.pAt(x - r.left, y - r.top); if (p != null) return { type: 'arc', p: p }; }
    }
    var el = document.elementFromPoint(x, y), d = el && el.closest('[data-dropday]');
    if (d) return { type: 'day', day: d.dataset.dropday, el: d };
    return null;
  }
  function snapClock(p) { var m = Math.round(SL.clockOfP(p) / 15) * 15; return ((m % 1440) + 1440) % 1440; }
  function startDrag() {
    g.drag = true; SL._dragging = true; g.row.classList.add('drag-src');
    if (navigator.vibrate && SL.doc.settings.haptics) { try { navigator.vibrate(8); } catch (e) { } }
  }
  document.addEventListener('pointerdown', function (e) {
    var row = e.target.closest('.row[data-id], .wi[data-id]'); if (!row || e.button > 0) return;
    if (e.target.closest('.ring, .more, input, .sugg')) return;
    g = { row: row, id: row.dataset.id, x: e.clientX, y: e.clientY, touch: e.pointerType !== 'mouse', pid: e.pointerId, drag: false, swipe: false, can: row.hasAttribute('data-drag'), sw: row.hasAttribute('data-swipe') };
    if (g.can && g.touch) g.hold = setTimeout(function () { if (g && !g.swipe) { startDrag(); ghostAt(g.x, g.y, titleOf(g.id)); } }, 280);
  });
  function titleOf(id) { var th = SL.thing(id); return th ? th.title : ''; }
  document.addEventListener('pointermove', function (e) {
    if (!g || e.pointerId !== g.pid) return;
    var dx = e.clientX - g.x, dy = e.clientY - g.y;
    if (g.drag) {
      var tg = dropTarget(e.clientX, e.clientY), label = titleOf(g.id);
      $$('.drop').forEach(function (x) { x.classList.remove('drop'); });
      if (tg && tg.type === 'arc') { label = SL.fmtTime(snapClock(tg.p)); SL.arc.preview(tg.p); }
      else { SL.arc.preview(null); if (tg) tg.el.classList.add('drop'); }
      ghostAt(e.clientX, e.clientY, label); g.tg = tg; return;
    }
    if (g.touch) {
      if (!g.swipe && g.sw && Math.abs(dx) > 12 && Math.abs(dx) > Math.abs(dy) * 1.5) { g.swipe = true; clearTimeout(g.hold); g.row.classList.add('swiping'); }
      if (g.swipe) { g.row.style.transform = 'translateX(' + SL.clamp(dx, -120, 120) + 'px)'; g.row.style.opacity = 1 - Math.min(.5, Math.abs(dx) / 240); }
      else if (Math.abs(dx) > 8 || Math.abs(dy) > 8) clearTimeout(g.hold);
    } else if (g.can && (Math.abs(dx) > 6 || Math.abs(dy) > 6)) { startDrag(); }
  });
  document.addEventListener('touchmove', function (e) { if (g && g.drag) e.preventDefault(); }, { passive: false });
  function endGesture(e, cancel) {
    if (!g || (e && e.pointerId !== g.pid)) return;
    clearTimeout(g.hold);
    var gg = g; g = null;
    if (gg.drag) {
      SL._dragging = false; var gh = $('.ghost'); if (gh) gh.remove(); SL.arc.preview(null);
      $$('.drop').forEach(function (x) { x.classList.remove('drop'); }); gg.row.classList.remove('drag-src');
      SL._swallowClick = true; setTimeout(function () { SL._swallowClick = false; }, 80);
      var tg = cancel ? null : gg.tg, th = SL.thing(gg.id);
      if (tg && th) {
        if (tg.type === 'arc') {
          var clock = SL.toHM(snapClock(tg.p)), day = SL.addDays(SL.today(), SL.state.viewDay);
          SL.withUndo(t('toast.placed', { time: SL.fmtTime(clock) }), function () { th = SL.single(th); th.at = clock; th.day = day; th.loose = false; th.list = th.list || null; });
        } else if (tg.type === 'day' && tg.day !== th.day) {
          SL.withUndo(t('toast.moved', { day: SL.dayWords(tg.day) }), function () { th = SL.single(th); th.day = tg.day; th.loose = false; });
        } else SL.render();
      } else SL.render();
      return;
    }
    if (gg.swipe) {
      var dx = (e ? e.clientX : gg.x) - gg.x; gg.row.classList.remove('swiping'); gg.row.style.transform = ''; gg.row.style.opacity = '';
      SL._swallowClick = true; setTimeout(function () { SL._swallowClick = false; }, 80);
      if (!cancel && dx > 72) SL.acts.tick(gg.row);
      else if (!cancel && dx < -72) SL.acts.rowmenu(gg.row);
    }
  }
  document.addEventListener('pointerup', function (e) { endGesture(e, false); });
  document.addEventListener('pointercancel', function (e) { endGesture(e, true); });
})();
