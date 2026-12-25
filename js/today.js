/* Still Light · today: sky words, Things, Rhythms, Overcast, Night. */
(function () {
  'use strict';
  var SL = window.SL, h = SL.h, t = SL.t, $ = SL.$, $$ = SL.$$;

  /* ---------- the words on the sky ---------- */
  function sentence() {
    var st = SL.state, span = SL.spanMin(), pn = SL.pNow(), s = SL.doc.settings, k = SL.today();
    if (st.viewDay > 0) {
      var vk = SL.addDays(k, st.viewDay), n = SL.thingsOn(vk).length;
      return { big: st.viewDay === 1 ? t('sky.tomorrow') : SL.dayName(vk), words: true, sub: n ? t('sky.tomorrow.some', { hours: SL.fmtHours(span), n: SL.plural(n, 'thing', 'things') }) : t('sky.tomorrow.sub', { hours: SL.fmtHours(span) }) };
    }
    if (st.scrubP != null && !st.rising) {
      /* the big time is shown to 5 minutes, so the difference is counted from the same rounded time */
      var sp = st.scrubP, big = Math.round(SL.clockOfP(sp) / 5) * 5, off = big - SL.clockOfP(sp), d = (sp - SL.clamp(pn, 0, 1)) * span, after = Math.max(0, (1 - sp) * span - off);
      d = Math.abs(d) < 1 ? 0 : Math.round(d + off);
      var rel = Math.abs(d) < 1 ? t('sky.scrub.now') : d > 0 ? t('sky.scrub.from', { dur: SL.fmtDur(d) }) : t('sky.scrub.ago', { dur: SL.fmtDur(-d) });
      return { big: SL.fmtTime(big), sub: window.innerWidth < 768 || after <= 0 ? rel : rel + ' ' + t('sky.scrub.after', { dur: SL.fmtDur(after) }), here: true, num: true };
    }
    if (SL.dayPeek(k).overcast) return { big: t('sky.overcast'), words: true, sub: t('sky.overcast.sub') };
    if (pn < 0) return { big: t('sky.first'), words: true, sub: t('sky.first.sub', { time: SL.fmtTime(SL.startMin()).replace(' am', '').replace(' pm', '') }) };
    if (pn > 1) {
      var ns = (SL.dayPeek(k).stars || []).length;
      if (!ns) return { big: t('sky.clear'), words: true, sub: t('sky.clear.sub') };
      return { big: ns === 1 ? t('sky.light1') : t('sky.lights', { n: ns }), words: true, sub: t('sky.lights.sub') };
    }
    var left = (1 - pn) * span;
    if (pn * span < 20) return { big: s.name ? t('sky.morning.name', { name: s.name }) : t('sky.morning'), words: true, sub: t('sky.morning.sub', { hours: SL.fmtHours(span) }) };
    if (left < 60) return { big: SL.fmtDur(left), num: true, sub: t('sky.left.one') };
    return { big: SL.fmtDur(left), num: true, sub: t('sky.left') };
  }
  SL.skyText = function () {
    var st = SL.state, k = SL.addDays(SL.today(), st.viewDay), head = $('#sky-right'), sen = $('#sentence');
    if (!head) return;
    var word = st.showDate ? SL.monthDay(k) : SL.dayName(k);
    var key = word + '|' + st.viewDay;
    if (head.dataset.k !== key) {
      head.dataset.k = key;
      head.innerHTML = h`<button class="sky-arrow" data-act="dayPrev" aria-label="${t('sky.prev')}">‹</button><button class="dayword" data-act="dayword" aria-label="${SL.dayName(k)}, ${SL.monthDay(k)}"><span class="shadow" aria-hidden="true">${word}</span><span class="w">${word}</span></button><button class="sky-arrow" data-act="dayNext" aria-label="${t('sky.next')}">›</button>`.s;
      SL.arc.sun();
    }
    var s = sentence(), coach = !SL.doc.settings.hints.sun && SL.state.coach && st.scrubP == null && SL.pNow() > 0 && SL.pNow() < 1;
    var html = h`<div class="big ${s.words ? 'words' : ''} ${s.words && String(s.big).length > 13 ? 'long' : ''}">${s.big}</div><div class="sub"><span>${s.sub}</span></div>${s.here && !SL.q('scrub') ? h`<button class="tbtn here" data-act="putHere"><u>${t('sky.puthere')}</u></button>` : ''}${coach ? h`<div class="coach">${t('sky.coach')}</div>` : ''}`.s;
    if (sen._h !== html) { sen._h = html; sen.innerHTML = html; }
    var aw = $('#away');
    if (st.away && !aw) {
      aw = document.createElement('div'); aw.id = 'away'; aw.className = 'away';
      aw.innerHTML = h`<div class="big">${t('away.big', { n: st.away })}</div><div class="sub">${t('away.sub')}</div><div><button class="tbtn" data-act="awayOk"><u>${t('away.ok')}</u></button></div>`.s;
      $('#sky').appendChild(aw);
    } else if (!st.away && aw) aw.remove();
    if (st.scrubP == null) {
      var kr = $('#sky').getBoundingClientRect(), ax = 0, ay0 = 1e9, ay1 = 0;
      SL.$$('.big, .sub span', sen).forEach(function (el) { var rg = document.createRange(); rg.selectNodeContents(el); var r = rg.getBoundingClientRect(); if (!r.width) return; ax = Math.max(ax, r.right - kr.left); ay0 = Math.min(ay0, r.top - kr.top); ay1 = Math.max(ay1, r.bottom - kr.top); });
      SL.stars.avoid = ax ? { x1: ax + 14, y0: ay0 - 8, y1: ay1 + 8 } : null;
    }
    SL.stars.sky();
  };
  SL.acts.awayOk = function () { SL.state.away = 0; SL.skyText(); };
  SL.acts.dayword = function () {
    if (SL.state.showDate) { SL.state.showDate = false; SL.go('days/month'); return; }
    SL.state.showDate = true; SL.skyText();
    clearTimeout(SL._sd); SL._sd = setTimeout(function () { SL.state.showDate = false; SL.skyText(); }, 3000);
  };
  SL.acts.dayNext = function () { if (SL.route.place !== 'today') SL.go('today'); SL.state.viewDay = Math.min(60, SL.state.viewDay + 1); SL.state.sel = null; SL.render(); SL.say(SL.dayWords(SL.arc.viewKey())); };
  SL.acts.dayPrev = function () {
    if (SL.state.viewDay > 0) { SL.state.viewDay--; SL.state.sel = null; SL.render(); SL.say(SL.dayWords(SL.arc.viewKey())); }
    else SL.go('night/' + SL.addDays(SL.today(), -1));
  };
  SL.acts.putHere = function () { var p = SL.state.scrubP; if (p == null) return; SL.capture.open({ at: SL.toHM(Math.round(SL.clockOfP(p) / 15) * 15), day: SL.today() }); };
  SL.acts.overcast = function () {
    var d = SL.day(SL.today()); d.overcast = !d.overcast; if (!d.overcast) d.one = d.one || null;
    SL.save(); if (SL.route.place !== 'today') SL.go('today'); else SL.render();
    if (d.overcast) SL.sound.play('overcast');
    SL.say(d.overcast ? t('sky.overcast') + '. ' + t('sky.overcast.sub') : t('oc.cleared'));
  };

  /* ---------- rows ---------- */
  SL.rowHtml = function (th, o) {
    o = o || {};
    var meta = o.meta != null ? o.meta : (th.at ? SL.fmtTime(th.at) : (th.size ? t('size.' + th.size) : ''));
    var off = th.at ? SL.offOf(th.at) : null;
    return h`<div class="row thing ${th.done ? 'done' : ''} ${o.now ? 'now' : ''}" data-id="${th.id}" ${o.drag === false ? '' : SL.raw('data-drag')} data-swipe ${off != null ? SL.raw('data-off="' + off + '" data-end="' + (off + (th.mins || 30)) + '"') : ''}>
      <button class="ring" data-act="tick" aria-pressed="${th.done ? 'true' : 'false'}" aria-label="${t(th.done ? 'row.undo' : 'row.done', { title: th.title })}"></button>
      <button class="rbody" data-act="edit"><span class="ttl ${th.matters ? 'matters' : ''}"><span>${th.title}</span></span>${th.note || o.sub ? h`<span class="sub">${o.sub || th.note}</span>` : ''}</button>
      ${meta ? h`<span class="meta">${meta}</span>` : ''}
      <button class="more" data-act="rowmenu" aria-label="${t('row.more', { title: th.title })}">···</button>
      ${o.now && !th.done ? h`<div class="stay"><button class="tbtn" data-act="stay"><u>${t('stay')}</u></button></div>` : ''}
    </div>`;
  };
  function inMin(off, nowOff) {
    var d = Math.round(off - nowOff);
    if (d <= 0 || d > 180) return '';
    return ' · ' + t('in', { dur: SL.fmtDur(d) });
  }
  function billRow(b, k) {
    var paid = b.paid && b.paid[k];
    return h`<div class="row ${paid ? 'done' : ''}"><div class="rbody"><span class="ttl"><span>${b.name}</span></span><span class="sub">${t('bill.today')}</span></div><span class="amt">${SL.money(+b.amount)}</span>
      <button class="tbtn" data-act="billPaid" data-id="${b.id}" data-due="${k}" style="margin-left:.75rem"><u>${paid ? t('bill.unpay') : t('bill.pay')}</u></button></div>`;
  }
  function addField(k, ph) { return h`<div class="add"><input type="text" data-fk="add-${k}" data-onkeydown="addKey" data-day="${k}" placeholder="${ph}" aria-label="${ph}" enterkeyhint="done" autocomplete="off" maxlength="400"></div>`; }
  SL.addField = addField;
  SL.acts.addKey = function (el, e) {
    if (e.key !== 'Enter' || !el.value.trim()) return;
    e.preventDefault();
    var items = SL.parse(el.value, { day: el.dataset.day, list: el.dataset.list || null });
    el.value = '';
    SL.applyCapture(items, { quiet: true });
  };

  /* ---------- Things ---------- */
  function thingsCol(k) {
    var st = SL.state, isToday = st.viewDay === 0, pn = SL.pNow(), nowOff = SL.minsSinceStart();
    var all = SL.thingsOn(k), open = all.filter(function (x) { return !x.done; }), done = all.filter(function (x) { return x.done; });
    var bills = SL.doc.settings.hidden.money ? [] : SL.billsOn(k);
    var night = isToday && pn > 1, out = [];
    if (night) out.push(nightBlock(k, open));
    var now = null;
    if (isToday && pn >= 0 && pn <= 1) {
      now = open.filter(function (x) { return x.at && SL.offOf(x.at) <= nowOff && SL.offOf(x.at) + (x.mins || 30) > nowOff; })[0] || open.filter(function (x) { return x.matters && !x.at; })[0] || null;
    }
    var timed = open.filter(function (x) { return x.at && x !== now; }), free = open.filter(function (x) { return !x.at && x !== now; });
    if (!all.length && !bills.length && !night) {
      out.push(h`<p class="empty">${t(isToday ? 'today.empty' : 'day.empty')}</p>`);
      out.push(addField(k, t(isToday ? 'add.today' : 'add.day', { day: SL.dayWords(k) })));
      if (isToday && !SL.doc.settings.hints.arc) out.push(h`<p class="note-line">${t('today.hint')}</p>`);
      return h`${out}`;
    }
    if (!night) {
      if (now) out.push(h`<h2 class="word">${t('g.now')}</h2><div class="rows">${SL.rowHtml(now, { now: true, meta: now.at ? SL.fmtTime(now.at) + (now.mins ? ' · ' + t('left', { dur: SL.fmtDur(Math.max(1, SL.offOf(now.at) + now.mins - nowOff)) }) : '') : '' })}</div>`);
      if (timed.length) out.push(h`<h2 class="word">${t(isToday ? 'g.next' : 'g.planned')}</h2><div class="rows">${timed.map(function (x) { return SL.rowHtml(x, { meta: SL.fmtTime(x.at) + (isToday ? inMin(SL.offOf(x.at), nowOff) : '') }); })}</div>`);
      out.push(h`<h2 class="word">${t(isToday ? 'g.whenever' : 'g.wheneverDay')}</h2><div class="rows">${free.map(function (x) { return SL.rowHtml(x); })}${bills.map(function (b) { return billRow(b, k); })}</div>`);
      out.push(addField(k, t(isToday ? 'add.today' : 'add.day', { day: SL.dayWords(k) })));
    }
    if (done.length) {
      out.push(h`<p class="foot"><button data-act="doneToggle" aria-expanded="${st.doneOpen ? 'true' : 'false'}">${t(night ? 'done.night' : 'done.count', { n: done.length })} <u style="text-decoration:none;border-bottom:1px solid var(--rule-2)">${t(st.doneOpen ? 'hide' : 'show')}</u></button></p>`);
      if (st.doneOpen) out.push(h`<div class="rows">${done.map(function (x) { return SL.rowHtml(x); })}</div>`);
    }
    if (isToday && !night) {
      var d = SL.dayPeek(k);
      out.push(st.noteOpen || d.note ? h`<h2 class="word">${t('night.line')}</h2><textarea class="area" rows="3" data-fk="daynote-${k}" data-day="${k}" data-oninput="dayNote" placeholder="${t('night.ph')}" aria-label="${t('night.line')}">${d.note || ''}</textarea>` : h`<p class="foot"><button class="tbtn quiet" data-act="noteOpen"><u>${t('night.line')}</u></button></p>`);
    }
    return h`${out}`;
  }
  SL.acts.doneToggle = function () { SL.state.doneOpen = !SL.state.doneOpen; SL.render(); };
  SL.acts.noteOpen = function () { SL.state.noteOpen = true; SL.render(); var a = $('[data-fk^="daynote"]'); if (a) a.focus(); };
  SL.acts.dayNote = function (el) { var k = el.dataset.day || SL.today(); SL.day(k).note = el.value; SL.save(); };
  SL.acts.billPaid = function (el) {
    var b = SL.doc.money.bills.filter(function (x) { return x.id === el.dataset.id; })[0]; if (!b) return;
    var due = el.dataset.due; if (b.paid[due]) delete b.paid[due]; else b.paid[due] = SL.today();
    SL.save(); SL.render();
  };

  /* ---------- Night ---------- */
  function nightBlock(k, open) {
    var d = SL.dayPeek(k), out = [];
    out.push(h`<h2 class="word">${t('night.tonight')}</h2><p class="lede" id="feel-q">${t('night.feel')}</p>
      <div class="words" role="group" aria-labelledby="feel-q">${['bright', 'fair', 'hazy', 'heavy'].map(function (f) { return h`<button data-act="feel" data-f="${f}" aria-pressed="${d.feel === f ? 'true' : 'false'}">${t('feel.' + f)}</button>`; })}</div>
      <h2 class="word">${t('night.line')}</h2>
      <textarea class="area" rows="4" data-fk="daynote-${k}" data-day="${k}" data-oninput="dayNote" placeholder="${t('night.ph')}" aria-label="${t('night.line')}">${d.note || ''}</textarea>`);
    if (open.length) {
      out.push(h`<h2 class="word">${t('night.open')}</h2><p class="lede">${t(open.length === 1 ? 'night.open.one' : 'night.open.say', { n: open.length })}</p>
        <div class="btns"><button class="tbtn" data-act="openAll" data-to="tomorrow"><u>${t('to.tomorrow')}</u></button><button class="tbtn" data-act="openAll" data-to="keep"><u>${t('to.keep')}</u></button><button class="tbtn quiet" data-act="openAll" data-to="go"><u>${t('to.letgo')}</u></button></div>
        <div class="rows">${open.map(function (x) { return SL.rowHtml(x); })}</div>`);
    }
    if (window.innerWidth < 900 && !SL.doc.settings.hidden.rhythms) {
      var ev = SL.rhythmsOn(k).filter(function (r) { return r.part === 'evening'; });
      if (ev.length) out.push(h`<h2 class="word">${t('part.evening')}</h2><div class="rows">${ev.map(function (r) { return rhythmRow(r, k); })}</div>`);
    }
    return h`${out}`;
  }
  SL.acts.feel = function (el) { var d = SL.day(el.dataset.day || SL.today()); d.feel = d.feel === el.dataset.f ? null : el.dataset.f; SL.save(); SL.render(); };
  SL.moveThing = function (th, to) {
    th = SL.single(th);
    /* a repeat moved onto a day that already has its own: that day's one stands, this one is simply skipped */
    if (to === 'tomorrow' && th.of && SL.seriesOn(th.of, SL.addDays(SL.today(), 1))) { th.gone = true; return; }
    if (to === 'tomorrow') { th.day = SL.addDays(SL.today(), 1); th.loose = false; }
    else if (to === 'today') { th.day = SL.today(); th.loose = false; th.from = null; }
    else if (to === 'keep') { th.from = th.day || th.from; th.day = null; th.at = null; th.loose = true; th.list = null; }
    else if (to === 'go') SL.removeThing(th);
  };
  SL.acts.openAll = function (el) {
    var k = SL.today(), to = el.dataset.to, open = SL.thingsOn(k).filter(function (x) { return !x.done; });
    SL.withUndo(t('toast.open.' + to, { n: open.length }), function () { open.forEach(function (x) { SL.moveThing(x, to); }); });
  };

  /* ---------- Rhythms ---------- */
  function rhythmRow(r, k) {
    var on = !!(SL.dayPeek(k).rhythms || {})[r.id], n = SL.moon(r, k);
    return h`<div class="row ${on ? 'done' : ''}" data-rid="${r.id}">
      <button class="ring" data-act="rtick" data-rid="${r.id}" aria-pressed="${on ? 'true' : 'false'}" aria-label="${t(on ? 'row.undo' : 'row.done', { title: r.name })}"></button>
      <button class="rbody" data-act="rhythmEdit" data-rid="${r.id}"><span class="ttl"><span>${r.name}</span></span></button>
      <span class="moonrow" title="${t('moon.title', { n: n })}">${SL.raw(SL.moonSvg(n / 28))}<span class="meta">${t('moon.of', { n: n })}</span></span></div>`;
  }
  function rhythmsCol(k) {
    var rs = SL.rhythmsOn(k), out = [];
    if (!SL.doc.rhythms.length) return h`<p class="empty">${t('rh.empty')}</p><button class="tbtn" data-act="rhythmNew"><u>${t('rh.add')}</u></button>`;
    ['morning', 'midday', 'evening', 'any'].forEach(function (part) {
      var mine = rs.filter(function (r) { return (r.part || 'any') === part; }); if (!mine.length) return;
      out.push(h`<h2 class="word">${t('part.' + part)}</h2><div class="rows">${mine.map(function (r) { return rhythmRow(r, k); })}</div>`);
    });
    if (!rs.length) out.push(h`<p class="empty">${t('rh.none.today')}</p>`);
    out.push(h`<p class="foot"><button class="tbtn" data-act="rhythmNew"><u>${t('rh.add')}</u></button></p><p class="note-line">${t('rh.moons')}</p>`);
    return h`${out}`;
  }
  SL.acts.rtick = function (el) {
    var k = SL.today(), d = SL.day(k), id = el.dataset.rid;
    if (d.rhythms[id]) delete d.rhythms[id]; else { d.rhythms[id] = true; SL.sound.play('tick'); SL.buzz(8); }
    SL.save(); SL.render();
    var r = SL.doc.rhythms.filter(function (x) { return x.id === id; })[0];
    if (r) SL.say(d.rhythms[id] ? t('say.rhythm', { name: r.name, n: SL.moon(r, k) }) : t('say.undone'));
  };

  /* ---------- Overcast ---------- */
  function overcastView(k) {
    var d = SL.dayPeek(k), open = SL.thingsOn(k).filter(function (x) { return !x.done; }), out = [];
    var one = d.one && d.one !== 'none' ? SL.thing(d.one) : null;
    if (one && (one.done || one.gone)) one = one.done ? one : null;
    if (!one && d.one !== 'none') one = open.filter(function (x) { return x.matters; })[0] || null;
    out.push(h`<h2 class="word">${t('oc.one')}<button class="tbtn" data-act="overcast" style="font-style:normal"><u>${t('oc.clear')}</u></button></h2>`);
    if (one) out.push(h`<div class="rows">${SL.rowHtml(one, { now: true, drag: false })}</div>${open.length > 1 ? h`<p class="foot"><button class="tbtn quiet" data-act="ocPick" data-id=""><u>${t('oc.change')}</u></button></p>` : ''}`);
    else if (d.one === 'none') out.push(h`<p class="empty">${t('oc.nothing')}</p><p class="foot"><button class="tbtn quiet" data-act="ocPick" data-id=""><u>${t('oc.change')}</u></button></p>`);
    else if (open.length) out.push(h`<p class="lede">${t('oc.which')}</p><div class="menu">${open.slice(0, 12).map(function (x) { return h`<button data-act="ocPick" data-id="${x.id}">${x.title}</button>`; })}<button data-act="ocPick" data-id="none"><i>${t('oc.none')}</i></button></div>`);
    else out.push(h`<p class="empty">${t('oc.nothing')}</p>`);
    if (!SL.doc.settings.hidden.rhythms) {
      var rs = SL.rhythmsOn(k).filter(function (r) { return r.overcast; }).slice(0, 3);
      if (rs.length) out.push(h`<h2 class="word">${t('oc.small')}</h2><div class="rows">${rs.map(function (r) { return rhythmRow(r, k); })}</div>`);
    }
    out.push(h`<p class="note-line">${t('oc.rest')}</p>`);
    return h`<div style="max-width:34rem">${out}</div>`;
  }
  SL.acts.ocPick = function (el) { var d = SL.day(SL.today()); if (el.dataset.id) { d.one = el.dataset.id; d.onePick = false; } else { d.one = null; d.onePick = true; } SL.save(); SL.render(); };

  /* ---------- the view ---------- */
  SL.views.today = function (r) {
    var st = SL.state, k = SL.addDays(SL.today(), st.viewDay), hid = SL.doc.settings.hidden;
    var oc = st.viewDay === 0 && SL.dayPeek(k).overcast;
    if (oc) {
      var d = SL.dayPeek(k);
      if (d.onePick) { /* show the chooser */
        var open = SL.thingsOn(k).filter(function (x) { return !x.done; });
        return h`<div style="max-width:34rem"><h2 class="word">${t('oc.one')}<button class="tbtn" data-act="overcast" style="font-style:normal"><u>${t('oc.clear')}</u></button></h2><p class="lede">${t('oc.which')}</p><div class="menu">${open.slice(0, 12).map(function (x) { return h`<button data-act="ocPick2" data-id="${x.id}">${x.title}</button>`; })}<button data-act="ocPick2" data-id="none"><i>${t('oc.none')}</i></button></div></div>`;
      }
      return overcastView(k);
    }
    var wide = window.innerWidth >= 900, both = wide && !hid.rhythms && st.viewDay === 0;
    var tab = hid.rhythms || st.viewDay !== 0 ? 'things' : r.tab;
    var ocBtn = st.viewDay === 0 ? h`<button class="tbtn quiet" data-act="overcast" style="margin-left:auto"><u>${t('oc.btn')}</u></button>` : h`<button class="tbtn quiet" data-act="dayHome" style="margin-left:auto"><u>${t('back.today')}</u></button>`;
    if (both) return h`<div class="two"><div><div class="seg"><button aria-current="true">${t('seg.things')}</button>${ocBtn}</div>${thingsCol(k)}</div><div><div class="seg"><button aria-current="true">${t('seg.rhythms')}</button></div>${rhythmsCol(k)}</div></div>`;
    var seg = h`<div class="seg" role="tablist"><button role="tab" data-act="tab" data-tab="things" aria-selected="${tab === 'things'}">${t('seg.things')}</button>${hid.rhythms || st.viewDay !== 0 ? '' : h`<button role="tab" data-act="tab" data-tab="rhythms" aria-selected="${tab === 'rhythms'}">${t('seg.rhythms')}</button>`}${ocBtn}</div>`;
    return h`${seg}<div style="max-width:40rem">${tab === 'rhythms' ? rhythmsCol(k) : thingsCol(k)}</div>`;
  };
  SL.acts.ocPick2 = function (el) { var d = SL.day(SL.today()); d.one = el.dataset.id; d.onePick = false; SL.save(); SL.render(); };
  SL.acts.dayHome = function () { SL.state.viewDay = 0; SL.render(); };
  SL.after.today = function () { if (SL.state.scrubP != null) SL.scrubList(SL.state.scrubP); };

  /* while scrubbing, only what is on at that hour stays lit */
  SL.scrubList = function (p) {
    var rows = $$('#page .row.thing'), off = p == null ? null : p * SL.spanMin();
    rows.forEach(function (r) {
      if (off == null) { r.style.opacity = ''; return; }
      var a = r.dataset.off, on = a != null && off >= +a - 7 && off < +r.dataset.end;
      r.style.opacity = on ? 1 : 0.3;
    });
  };
  SL.showRow = function (id) {
    var r = $('#page .row[data-id="' + (window.CSS && CSS.escape ? CSS.escape(id) : id) + '"]'); if (!r) return;
    if (window.innerWidth >= 1100) r.scrollIntoView({ block: 'nearest', behavior: SL.calm() ? 'auto' : 'smooth' });
  };

  /* ---------- tick ---------- */
  SL.buzz = function (p) { if (navigator.vibrate && SL.doc.settings.haptics && !SL.still) { try { navigator.vibrate(p); } catch (e) { } } };
  SL.acts.tick = function (el) {
    var row = el.closest('[data-id]'), th = SL.thing(row.dataset.id); if (!th) return;
    var on = !th.done, from = null;
    if (on) {
      var skyOn = $('#sky').offsetParent !== null && SL.state.viewDay === 0;
      if (skyOn && th.at && th.day === SL.today() && window.scrollY < 80) { var a = SL.arc.pt(SL.arc.pp(th.at)), sr = $('#sky').getBoundingClientRect(); from = { x: sr.left + a.x, y: sr.top + a.y }; }
      else { var rr = (row.querySelector('.ring') || row).getBoundingClientRect(); from = { x: rr.left + rr.width / 2, y: rr.top + rr.height / 2 }; }
    }
    th = SL.tick(th, on);
    if (th.list === 'groceries' && on) th.clearSoon = true;
    SL.save();
    if (on) {
      SL.sound.play('tick'); SL.buzz(8);
      var skyVis = $('#sky').offsetParent !== null && SL.state.viewDay === 0 && !SL.calm();
      if (skyVis) {
        SL.stars.hide = SL.stars.hide || {}; SL.stars.hide[th.id] = 1;
        var to = SL.stars.skyPos(th.id), id = th.id;
        if (to.y < -10) to = { x: to.x, y: -10 };
        SL.spark(from, to, { cls: 'star', ms: 760, lift: 30, done: function () { delete SL.stars.hide[id]; SL.stars.sky(); } });
      }
      SL.say(t('say.done', { n: (SL.dayPeek(SL.today()).stars || []).length }));
    } else SL.say(t('say.undone'));
    SL.render();
  };
  var _pts = SL.stars.points;
  SL.stars.points = function (x, W, H, stars, o) { var hd = SL.stars.hide; if (hd) stars = stars.filter(function (s) { return !hd[s.id]; }); return _pts(x, W, H, stars, o); };

  /* tap a star at night to read what it was */
  document.addEventListener('click', function (e) {
    if (!e.target.closest || !e.target.closest('#sky') || e.target.closest('button, [data-mark]')) return;
    var old = $('#sky .starlab'); if (old) old.remove();
    var d = SL.dayPeek(SL.today()); if (!(d.stars || []).length || SL.state.viewDay !== 0) return;
    var hit = SL.stars.hit(e.clientX, e.clientY, $('#stars'), d.stars, { top: SL.stars.band().top, bottom: SL.stars.band().bottom, avoid: SL.stars.avoid }); if (!hit) return;
    var lab = document.createElement('div'); lab.className = 'starlab'; lab.textContent = hit.s.title; lab.style.left = SL.clamp(hit.x, 70, $('#sky').clientWidth - 70) + 'px'; lab.style.top = hit.y + 'px';
    $('#sky').appendChild(lab); SL.say(hit.s.title); setTimeout(function () { lab.remove(); }, 2600);
  });

  /* capture hook: label one of tonight's stars and leave it up */
  SL.starLabel = function (n) {
    var d = SL.dayPeek(SL.today()), st = (d.stars || [])[n - 1], sky = $('#sky'); if (!st || !sky) return;
    var p = SL.stars.pos(st.id, sky.clientWidth, sky.clientHeight, SL.stars.band().top, SL.stars.band().bottom, SL.stars.avoid);
    var lab = document.createElement('div'); lab.className = 'starlab'; lab.textContent = st.title; lab.style.left = SL.clamp(p.x, 70, sky.clientWidth - 70) + 'px'; lab.style.top = p.y + 'px'; sky.appendChild(lab);
  };

  /* ---------- row menu ---------- */
  SL.acts.rowmenu = function (el) {
    var row = el.closest('[data-id]'), th = SL.thing(row.dataset.id); if (!th) return;
    var k = SL.today(), items = [];
    /* a repeating thing: this day only, or the whole series */
    var rep = !!SL.repeatOf(th), first = !!th.repeat;
    function mv(to, key) {
      var one = function () { SL.withUndo(t('toast.to.' + to), function () { SL.moveThing(SL.thing(th.id) || th, to); }); };
      var all = function () { SL.withUndo(t('toast.to.' + to), function () { SL.moveSeries(SL.thing(th.id) || th, to); }); };
      var ask = rep && (to === 'go' || to === 'keep' || (to === 'tomorrow' && first));
      items.push({ label: t(key), fn: ask ? function () { setTimeout(function () { SL.menu(t('rep.ask', { title: th.title }), [{ label: t('rep.just'), fn: one }, { label: t('rep.all'), fn: all }]); }, 0); } : one });
    }
    if (th.day !== k || th.loose) mv('today', 'to.today');
    if (th.day !== SL.addDays(k, 1)) mv('tomorrow', 'to.tomorrow');
    items.push({ label: t('to.pick'), fn: function () { SL.editor.open(th.id); } });
    if (!th.done) items.push({ label: t('stay'), fn: function () { SL.focusUI.start(th.id); } });
    if (!th.loose) mv('keep', 'to.keep');
    items.push({ label: t('to.list'), fn: function () { SL.menu(th.title, SL.doc.lists.map(function (l) { return { label: l.name, fn: function () { SL.withUndo(t('toast.to.list', { list: l.name }), function () { var x = SL.single(SL.thing(th.id) || th); x.list = l.id; x.loose = false; x.day = null; x.at = null; }); } }; })); } });
    mv('go', 'to.letgo');
    SL.menu(th.title, items);
  };
  SL.acts.stay = function (el) { var row = el.closest('[data-id]'); SL.focusUI.start(row.dataset.id); };
})();
