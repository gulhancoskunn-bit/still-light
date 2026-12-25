/* Still Light · keep: Loose, Lists, Notes. */
(function () {
  'use strict';
  var SL = window.SL, h = SL.h, t = SL.t, $ = SL.$;

  function segRow(tab) { return h`<div class="seg" role="tablist">${['loose', 'lists', 'notes'].map(function (x) { return h`<button role="tab" data-act="tab" data-tab="${x}" aria-selected="${tab === x}">${t('seg.' + x)}${x === 'loose' ? '' : ''}</button>`; })}</div>`; }

  /* ---------- loose ---------- */
  function suggLabel(th) { return t('sugg.' + (th.hint && SL.S['sugg.' + th.hint] ? th.hint : 'today')); }
  function looseRow(th) {
    return h`<div class="row thing" data-id="${th.id}" data-swipe data-drag>
      <button class="ring" data-act="tick" aria-pressed="false" aria-label="${t('row.done', { title: th.title })}"></button>
      <button class="rbody" data-act="edit"><span class="ttl ${th.matters ? 'matters' : ''}"><span>${th.title}</span></span>${th.from ? h`<span class="sub">${t('from', { day: SL.dayWords(th.from) })}</span>` : (th.note ? h`<span class="sub">${th.note}</span>` : '')}</button>
      <button class="tbtn quiet sugg" data-act="looseSugg"><u>${suggLabel(th)}</u></button>
      <button class="more" data-act="rowmenu" aria-label="${t('row.more', { title: th.title })}">···</button></div>`;
  }
  function looseCol() {
    var L = SL.looseThings();
    if (!L.length) return h`<p class="empty">${t('loose.empty')}</p>${addLoose()}`;
    return h`${L.length >= 5 ? h`<p class="foot" style="padding-top:.25rem"><button class="tbtn" data-act="sortStart"><u>${t('loose.sort')}</u></button></p>` : ''}<div class="rows">${L.map(looseRow)}</div>${addLoose()}`;
  }
  function addLoose() { return h`<div class="add"><input type="text" data-fk="add-loose" data-onkeydown="looseAdd" placeholder="${t('loose.add')}" aria-label="${t('loose.add')}" autocomplete="off" maxlength="400"></div>`; }
  SL.acts.looseAdd = function (el, e) {
    if (e.key !== 'Enter' || !el.value.trim()) return; e.preventDefault();
    var v = el.value; el.value = ''; SL.applyCapture(SL.parse(v, {}), {});
  };
  SL.acts.looseSugg = function (el) {
    var row = el.closest('[data-id]'), th = SL.thing(row.dataset.id); if (!th) return;
    var hint = th.hint || 'today';
    if (hint === 'note') { SL.withUndo(t('toast.to.note'), function () { SL.doc.notes.unshift({ id: SL.uid(), title: th.title, body: th.note || '', pinned: false, created: SL.now().toISOString(), edited: SL.now().toISOString(), ex: !!th.ex }); SL.removeThing(th); }); return; }
    if (hint === 'bill' && !SL.doc.settings.hidden.money) { SL.withUndo(t('toast.to.bill'), function () { SL.doc.money.bills.push({ id: SL.uid(), name: th.title, amount: 0, repeat: 'month', day: SL.parseKey(SL.today()).getDate(), date: null, paid: {}, ex: !!th.ex }); SL.removeThing(th); }); return; }
    if (hint === 'groceries') { SL.withUndo(t('toast.to.list', { list: 'Groceries' }), function () { th.list = 'groceries'; th.loose = false; th.from = null; }); return; }
    var to = hint === 'tomorrow' ? 'tomorrow' : 'today';
    SL.withUndo(t('toast.to.' + to), function () { SL.moveThing(th, to); });
  };
  /* one at a time */
  function sortView() {
    var L = sortLeft(), th = L[0];
    if (!th) { SL.state.sortOne = false; return h`<p class="empty">${t('loose.empty')}</p>`; }
    return h`<div class="sortone" data-id="${th.id}"><p class="meta">${t('sort.left', { n: L.length })}</p><p class="one">${th.title}</p>
      <div class="words">${[['today', t('to.today')], ['week', t('sort.week')], ['list', t('sort.list')], ['go', t('to.letgo')]].map(function (o, i) { return h`<button data-act="sortPick" data-v="${o[0]}"><span class="not-phone"><kbd>${i + 1}</kbd> </span>${o[1]}</button>`; })}</div>
      <p class="foot" style="padding-top:2.5rem"><button class="tbtn quiet" data-act="sortSkip"><u>${t('sort.skip')}</u></button> &nbsp; <button class="tbtn quiet" data-act="sortStop"><u>${t('sort.stop')}</u></button></p></div>`;
  }
  function sortLeft() { var sk = SL.state.skips || {}; return SL.looseThings().filter(function (x) { return !sk[x.id]; }); }
  SL.acts.sortStart = function () { SL.state.sortOne = true; SL.state.skips = {}; SL.render(); };
  SL.acts.sortStop = function () { SL.state.sortOne = false; SL.render(); SL.toast(t('sort.done')); };
  SL.acts.sortSkip = function () { var th = sortLeft()[0]; if (th) SL.state.skips[th.id] = 1; if (!sortLeft().length) { SL.acts.sortStop(); return; } SL.render(); };
  SL.acts.sortPick = function (b) {
    var th = sortLeft()[0]; if (!th) return; var v = b.dataset.v;
    SL.withUndo(t('toast.sorted'), function () {
      if (v === 'today') SL.moveThing(th, 'today');
      else if (v === 'week') { th.day = SL.addDays(SL.today(), 2); th.loose = false; }
      else if (v === 'list') { th.list = 'todo'; if (!SL.doc.lists.some(function (l) { return l.id === 'todo'; })) th.list = SL.doc.lists[0].id; th.loose = false; th.from = null; }
      else SL.removeThing(th);
    });
    if (!sortLeft().length) { SL.state.sortOne = false; SL.render(); SL.toast(SL.t('sort.done')); }
  };

  /* ---------- lists ---------- */
  function listsCol() {
    var today = SL.today();
    return h`${SL.doc.lists.slice().sort(function (a, b) { return a.order - b.order; }).map(function (l) {
      var th = SL.listThings(l.id).filter(function (x) { return !x.done || x.doneDay === today; }), open = th.filter(function (x) { return !x.done; }).length;
      return h`<h2 class="word"><button data-act="listMenu" data-list="${l.id}" style="font:inherit;min-height:44px" aria-label="${t('list.menu', { name: l.name })}">${l.name}</button><span class="count"><button data-act="listFold" data-list="${l.id}" aria-expanded="${!l.collapsed}" style="min-height:44px;font:inherit;color:inherit">${open ? open : ''} ${t(l.collapsed ? 'show' : 'hide')}</button></span></h2>
        ${l.collapsed ? '' : h`<div class="rows">${th.map(function (x) { return SL.rowHtml(x, { meta: x.day ? SL.dayWords(x.day) : '' }); })}</div>${!th.length ? h`<p class="note-line" style="font-style:italic">${t('list.empty')}</p>` : ''}<div class="add"><input type="text" data-fk="add-l-${l.id}" data-onkeydown="addKey" data-list="${l.id}" placeholder="${t('list.add', { name: l.name })}" aria-label="${t('list.add', { name: l.name })}" autocomplete="off" maxlength="400"></div>`}`;
    })}
    <div class="add" style="margin-top:2rem"><input type="text" data-fk="add-list" data-onkeydown="listNew" placeholder="${t('list.new')}" aria-label="${t('list.new')}" autocomplete="off" maxlength="40"></div>`;
  }
  SL.acts.listFold = function (b) { var l = SL.doc.lists.filter(function (x) { return x.id === b.dataset.list; })[0]; if (l) { l.collapsed = !l.collapsed; SL.save(); SL.render(); } };
  SL.acts.listNew = function (el, e) {
    if (e.key !== 'Enter' || !el.value.trim()) return; e.preventDefault();
    SL.doc.lists.push({ id: SL.uid(), name: el.value.trim().slice(0, 40), order: SL.doc.lists.length, collapsed: false }); el.value = ''; SL.save(); SL.render();
  };
  SL.acts.listMenu = function (b) {
    var l = SL.doc.lists.filter(function (x) { return x.id === b.dataset.list; })[0]; if (!l) return;
    SL.menu(l.name, [
      { label: t('list.rename'), fn: function () {
        SL.layer.open({ cls: 'small', label: t('list.rename'), render: function () { return h`<div class="layer-top"><h2 class="layer-title">${t('list.rename')}</h2></div><input class="bigtitle" id="ln" type="text" value="${l.name}" maxlength="40" autofocus data-onkeydown="listRenameKey" aria-label="${t('list.rename')}"><div class="cap-foot"><span></span><button class="fbtn" data-act="listRenameOk">${t('done')}</button></div>`; } });
        SL.acts.listRenameOk = function () { var v = $('#ln').value.trim(); if (v) l.name = v; SL.layer.close(); SL.save(); SL.render(); };
        SL.acts.listRenameKey = function (i, e) { if (e.key === 'Enter') SL.acts.listRenameOk(); };
      } },
      { label: t('list.remove'), fn: function () { if (SL.doc.lists.length < 2) return; SL.withUndo(t('toast.list.gone'), function () { SL.doc.things.forEach(function (x) { if (x.list === l.id) { x.list = null; if (!x.day && !x.done) x.loose = true; } }); SL.doc.lists = SL.doc.lists.filter(function (x) { return x !== l; }); }); } }
    ]);
  };
  /* ticked groceries clear when you leave the screen */
  SL.clearGroceries = function () {
    var n = [], snap = null;
    SL.doc.things.forEach(function (x) { if (x.list === 'groceries' && x.done && !x.cleared) { if (!snap) snap = JSON.stringify(SL.doc); x.cleared = true; n.push(x); } });
    if (n.length) { SL.save(); SL.snapToast(t('toast.groceries', { n: n.length }), snap, { ms: 6000, label: t('bringback') }); }
  };

  /* ---------- notes ---------- */
  function notesCol() {
    var st = SL.state, q = (st.noteQ || '').toLowerCase(), rows = [];
    if (st.noteFilter !== 'night') SL.doc.notes.forEach(function (n) { rows.push({ id: n.id, title: n.title || t('note.untitled'), body: n.body, when: n.edited || n.created, pinned: n.pinned, to: 'note/' + n.id }); });
    if (st.noteFilter !== 'mine') Object.keys(SL.doc.days).forEach(function (k) { var d = SL.doc.days[k]; if (d.note && d.note.trim()) rows.push({ id: k, title: SL.dayName(k) + ', ' + SL.monthDay(k), body: d.note, when: SL.parseKey(k).toISOString(), night: true, to: k === SL.today() ? 'today' : 'night/' + k }); });
    if (q) rows = rows.filter(function (r) { return (r.title + ' ' + r.body).toLowerCase().indexOf(q) >= 0; });
    rows.sort(function (a, b) { return (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) || (a.when < b.when ? 1 : -1); });
    return h`<div class="nav-row"><div class="words" role="group" aria-label="${t('note.filter')}">${[['all', t('note.all')], ['mine', t('note.mine')], ['night', t('note.night')]].map(function (o) { return h`<button data-act="noteFilter" data-v="${o[0]}" aria-pressed="${st.noteFilter === o[0]}">${o[1]}</button>`; })}</div><span style="flex:1"></span><button class="tbtn" data-act="noteNew"><u>${t('note.new')}</u></button></div>
      <div class="add"><input type="search" data-fk="note-q" data-oninput="noteQ" value="${st.noteQ || ''}" placeholder="${t('note.search')}" aria-label="${t('note.search')}" autocomplete="off"></div>
      ${rows.length ? h`<div>${rows.slice(0, 300).map(function (r) { return h`<button class="nrow" data-act="go" data-to="${r.to}"><b>${r.pinned ? SL.raw('<span class="matters"></span>') : ''}${r.title}</b><span>${r.body}</span><small>${r.night ? t('note.nightnote') : t('note.edited', { when: SL.agoWords(r.when) })}</small></button>`; })}</div>` : h`<p class="empty">${t(q ? 'note.none' : 'note.empty')}</p>`}`;
  }
  SL.acts.noteFilter = function (b) { SL.state.noteFilter = b.dataset.v; SL.render(); };
  SL.acts.noteQ = function (el) { SL.state.noteQ = el.value; SL.render(); };
  SL.acts.noteNew = function () { var n = { id: SL.uid(), title: '', body: '', pinned: false, created: SL.now().toISOString(), edited: SL.now().toISOString(), ex: false }; SL.doc.notes.unshift(n); SL.save(); SL.go('note/' + n.id); };
  function note(id) { return SL.doc.notes.filter(function (n) { return n.id === id; })[0]; }
  SL.views.note = function (r) {
    var n = note(r.arg);
    if (!n) return h`<p class="empty">${t('note.gone')}</p><button class="tbtn" data-act="go" data-to="keep/notes"><u>${t('seg.notes')}</u></button>`;
    return h`<div style="max-width:40rem"><div class="nav-row"><button class="tbtn quiet" data-act="noteBack"><u>${t('seg.notes')}</u></button><span style="flex:1"></span><button class="tbtn quiet" data-act="notePin" aria-pressed="${n.pinned}"><u>${t(n.pinned ? 'note.unpin' : 'note.pin')}</u></button><button class="tbtn quiet" data-act="noteGo"><u>${t('to.letgo')}</u></button></div>
      <input class="bigtitle" type="text" data-fk="n-title" data-oninput="noteTitle" value="${n.title}" placeholder="${t('note.title.ph')}" aria-label="${t('note.title')}" maxlength="160">
      <textarea class="note-body" data-fk="n-body" data-oninput="noteBody" placeholder="${t('note.body.ph')}" aria-label="${t('note.body')}">${n.body}</textarea></div>`;
  };
  SL.after.note = function () { var b = $('.note-body'); if (b) { b.style.height = 'auto'; b.style.height = Math.max(b.scrollHeight + 24, window.innerHeight * 0.45) + 'px'; } };
  SL.acts.noteTitle = function (el) { var n = note(SL.route.arg); if (n) { n.title = el.value; n.edited = SL.now().toISOString(); SL.save(); } };
  SL.acts.noteBody = function (el) { var n = note(SL.route.arg); if (n) { n.body = el.value; n.edited = SL.now().toISOString(); SL.save(); el.style.height = 'auto'; el.style.height = Math.max(el.scrollHeight + 24, window.innerHeight * 0.45) + 'px'; } };
  SL.acts.notePin = function () { var n = note(SL.route.arg); if (n) { n.pinned = !n.pinned; SL.save(); SL.render(); } };
  SL.acts.noteBack = function () { var n = note(SL.route.arg); if (n && !n.title.trim() && !n.body.trim()) { SL.doc.notes = SL.doc.notes.filter(function (x) { return x !== n; }); SL.save(); } SL.go('keep/notes'); };
  SL.acts.noteGo = function () { var n = note(SL.route.arg); if (!n) return; var snap = JSON.stringify(SL.doc); SL.doc.notes = SL.doc.notes.filter(function (x) { return x !== n; }); SL.save(); SL.go('keep/notes'); SL.snapToast(t('toast.gone'), snap); };

  SL.views.keep = function (r) {
    var head = h`<div class="title-row"><h1 class="title">${t('nav.keep')}</h1></div><p class="lede">${t('keep.lede')}</p>`;
    if (SL.state.sortOne && r.tab === 'loose') return h`${head}${sortView()}`;
    var wide = window.innerWidth >= 900;
    if (wide && r.tab !== 'notes') return h`${head}<div class="seg" role="tablist"><button role="tab" aria-selected="true" data-act="tab" data-tab="${r.tab}">${t('seg.loose')} + ${t('seg.lists')}</button><button role="tab" data-act="tab" data-tab="notes" aria-selected="false">${t('seg.notes')}</button></div><div class="two narrow-left"><div><h2 class="word">${t('seg.loose')}</h2>${looseCol()}</div><div>${listsCol()}</div></div>`;
    return h`${head}${segRow(r.tab)}<div style="max-width:40rem">${r.tab === 'lists' ? listsCol() : r.tab === 'notes' ? notesCol() : looseCol()}</div>`;
  };
  document.addEventListener('keydown', function (e) {
    if (!SL.state.sortOne || SL.route.place !== 'keep' || SL.layer.top() || /INPUT|TEXTAREA/.test((e.target.tagName || ''))) return;
    var i = ['1', '2', '3', '4'].indexOf(e.key); if (i < 0) return;
    var b = SL.$$('.sortone [data-act="sortPick"]')[i]; if (b) { e.preventDefault(); e.stopImmediatePropagation(); b.click(); }
  }, true);
})();
