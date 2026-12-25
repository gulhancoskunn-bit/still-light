/* Still Light · days: Week, Month, Back (the almanac), a Night. */
(function () {
  'use strict';
  var SL = window.SL, h = SL.h, t = SL.t, $ = SL.$, $$ = SL.$$;

  function segRow(tab) {
    var hid = SL.doc.settings.hidden;
    return h`<div class="seg" role="tablist">${['week', 'month', 'back'].filter(function (x) { return x !== 'back' || !hid.back; }).map(function (x) { return h`<button role="tab" data-act="tab" data-tab="${x}" aria-selected="${tab === x}">${t('seg.' + x)}</button>`; })}</div>`;
  }
  function weekStartKey(off) {
    var k = SL.today(), d = SL.parseKey(k).getDay(), ws = SL.doc.settings.weekStart, back = (d - ws + 7) % 7;
    return SL.addDays(k, -back + off * 7);
  }
  /* a small flattened arc for one day */
  function miniArc(k, w, hh) {
    var today = SL.today(), span = SL.spanMin(), hy = hh - 10, cx = w / 2, rx = w / 2 - 8, ry = hh - 24, out = [];
    function pt(p) { return { x: cx - rx * Math.cos(Math.PI * p), y: hy - ry * Math.sin(Math.PI * p) }; }
    function seg(a, b) { var A = pt(a), B = pt(b); return 'M' + A.x.toFixed(1) + ' ' + A.y.toFixed(1) + 'A' + rx + ' ' + ry + ' 0 0 1 ' + B.x.toFixed(1) + ' ' + B.y.toFixed(1); }
    out.push(h`<line class="hz" x1="0" y1="${hy}" x2="${w}" y2="${hy}"/><path class="a-line" d="${seg(0, 1)}"/>`);
    if (k < today) {
      var st = (SL.dayPeek(k).stars || []).slice(0, 14);
      st.forEach(function (s) { var p = SL.stars.pos(s.id, w - 24, ry - 4, 0, 1); out.push(h`<circle class="starm" cx="${(12 + p.x).toFixed(1)}" cy="${(hy - ry + 2 + p.y * 0.9).toFixed(1)}" r="${s.size === 'b' ? 1.8 : 1.3}"/>`); });
    } else {
      var th = SL.thingsOn(k).filter(function (x) { return x.at; });
      th.forEach(function (x) { var off = SL.offOf(x.at); if (x.mins && off < span && off + x.mins > 0) out.push(h`<path class="blk" d="${seg(Math.max(0, off / span), Math.min(1, (off + x.mins) / span))}"/>`); });
      th.forEach(function (x) { var a = pt(SL.clamp(SL.pOf(x.at), -0.03, 1.03)); out.push(h`<circle class="mk ${x.done ? 'done' : ''}" cx="${a.x.toFixed(1)}" cy="${a.y.toFixed(1)}" r="2.6"/>`); });
      if (k === today) { var pn = SL.pNow(); if (pn >= 0 && pn <= 1) { var s2 = pt(pn); out.push(h`<circle class="sunm" cx="${s2.x.toFixed(1)}" cy="${s2.y.toFixed(1)}" r="4.5"/>`); } }
    }
    if (!SL.doc.settings.hidden.money) SL.billsOn(k).forEach(function (b, i) { out.push(h`<rect class="bill" x="${(cx - 2.5 + (i - 0.5) * 9).toFixed(1)}" y="${hy - 2.5}" width="5" height="5"/>`); });
    return h`<svg class="wk" viewBox="0 0 ${w} ${hh}" aria-hidden="true">${out}</svg>`;
  }
  function daySummary(k) {
    var th = SL.thingsOn(k), n = th.length, b = SL.doc.settings.hidden.money ? 0 : SL.billsOn(k).length;
    if (k < SL.today()) { var s = (SL.dayPeek(k).stars || []).length; return SL.plural(s, 'light', 'lights'); }
    return (n ? SL.plural(n, 'thing', 'things') : t('wk.open')) + (b ? ', ' + SL.plural(b, 'bill', 'bills') : '');
  }
  function weekView() {
    var st = SL.state, k0 = weekStartKey(st.weekOff), today = SL.today(), keys = [], i;
    for (i = 0; i < 7; i++) keys.push(SL.addDays(k0, i));
    var title = st.weekOff === 0 ? t('wk.this') : st.weekOff === 1 ? t('wk.next') : st.weekOff === -1 ? t('wk.last') : t('wk.of', { day: SL.monthDay(k0) });
    var bands = keys.map(function (k) {
      var open = st.openBand === k, past = k < today, th = SL.thingsOn(k), untimed = th.filter(function (x) { return !x.at && !x.done; }).length;
      var body = '';
      if (open) {
        if (past) { var d = SL.dayPeek(k); body = h`<div class="band-body">${(d.stars || []).length ? h`<ul>${d.stars.map(function (s) { return h`<li class="row"><div class="rbody"><span class="ttl"><span>${s.title}</span></span></div></li>`; })}</ul>` : h`<p class="note-line">${t('night.quiet')}</p>`}<button class="tbtn quiet" data-act="go" data-to="night/${k}"><u>${t('wk.opennight')}</u></button></div>`; }
        else body = h`<div class="band-body"><div class="rows">${th.map(function (x) { return SL.rowHtml(x); })}${SL.doc.settings.hidden.money ? '' : SL.billsOn(k).map(function (b) { return h`<div class="row"><div class="rbody"><span class="ttl"><span>${b.name}</span></span><span class="sub">${t('bill.due')}</span></div><span class="amt">${SL.money(+b.amount)}</span></div>`; })}</div>${!th.length && k !== today ? h`<p class="note-line">${t('wk.dayopen')}</p>` : ''}${SL.addField(k, t('add.day', { day: SL.dayWords(k) }))}</div>`;
      }
      return h`<div class="band ${k === today ? 'today' : ''}" data-dropday="${past ? '' : k}"><button class="band-head" data-act="bandToggle" data-day="${k}" aria-expanded="${open}" aria-label="${SL.dayName(k)} ${SL.monthDay(k)}, ${daySummary(k)}">
        <span class="bd"><b>${SL.dayShort(k)}</b><span>${+k.slice(8)}</span></span>${miniArc(k, 240, 64)}<span class="bx meta">${untimed ? '+' + untimed : ''}</span></button>${body}</div>`;
    });
    var cols = keys.map(function (k) {
      var past = k < today, th = SL.thingsOn(k), d = SL.dayPeek(k);
      return h`<div class="wcol ${k === today ? 'today' : ''}" data-dropday="${past ? '' : k}"><h3><b>${SL.dayShort(k)}</b><span>${+k.slice(8)}</span></h3>${miniArc(k, 120, 56)}
        ${past ? (d.stars || []).map(function (s) { return h`<div class="wi done" style="cursor:default;text-decoration:none">${s.title}</div>`; }) : th.map(function (x) { return h`<button class="wi ${x.done ? 'done' : ''}" data-id="${x.id}" data-drag data-act="edit">${x.matters ? SL.raw('<span class="matters"></span>') : ''}${x.title}${x.at ? h`<small>${SL.fmtTime(x.at)}${x.mins ? ' · ' + SL.fmtDur(x.mins) : ''}</small>` : ''}</button>`; })}
        ${past ? h`<button class="tbtn quiet" data-act="go" data-to="night/${k}" style="font-size:.75rem"><u>${t('wk.night')}</u></button>` : h`${SL.doc.settings.hidden.money ? '' : SL.billsOn(k).map(function (b) { return h`<div class="wi" style="cursor:default">${b.name}<small>${SL.money(+b.amount)}</small></div>`; })}<input class="wadd" type="text" data-fk="wadd-${k}" data-onkeydown="addKey" data-day="${k}" placeholder="${t('wk.add')}" aria-label="${t('add.day', { day: SL.dayWords(k) })}" autocomplete="off" maxlength="400">`}</div>`;
    });
    var loose = SL.looseThings().length + SL.doc.things.filter(function (x) { return x.list === 'todo' && !x.done && !x.gone; }).length;
    var empty = keys.every(function (k) { return k < today || !SL.thingsOn(k).length; });
    return h`<div class="title-row"><h1 class="title">${title}</h1></div>${segRow('week')}
      <div class="nav-row"><button class="tbtn quiet" data-act="weekNav" data-d="-1"><u>${t('earlier')}</u></button>${st.weekOff ? h`<button class="tbtn" data-act="weekNav" data-d="0"><u>${t('wk.this')}</u></button>` : ''}<button class="tbtn quiet" data-act="weekNav" data-d="1"><u>${t('later')}</u></button></div>
      <div class="bands">${bands}</div><div class="wcols">${cols}</div>
      ${empty && st.weekOff >= 0 ? h`<p class="empty">${t('wk.empty')}</p>` : ''}
      ${loose ? h`<p class="foot"><button class="tbtn quiet" data-act="go" data-to="keep/loose"><u>${t('wk.notthis', { n: SL.plural(loose, 'thing is', 'things are') })}</u></button></p>` : ''}`;
  }
  SL.acts.bandToggle = function (b) { SL.state.openBand = SL.state.openBand === b.dataset.day ? null : b.dataset.day; SL.render(); };
  SL.acts.weekNav = function (b) { var d = +b.dataset.d; SL.state.weekOff = d === 0 ? 0 : SL.state.weekOff + d; SL.state.openBand = null; SL.render(); };

  /* ---------- month ---------- */
  function sunCell(n, isToday) {
    var f = n === 0 ? 0 : n <= 2 ? 0.34 : n <= 5 ? 0.67 : 1, id = 'c' + Math.random().toString(36).slice(2, 8);
    return h`<svg viewBox="0 0 18 18" aria-hidden="true">${f > 0 ? h`<clipPath id="${id}"><rect x="0" y="${(16 - 14 * f).toFixed(1)}" width="18" height="18"/></clipPath><circle class="ms-fill" cx="9" cy="9" r="7" clip-path="url(#${id})"/>` : ''}<circle class="ms-out" cx="9" cy="9" r="7"/></svg>`;
  }
  function monthView() {
    var st = SL.state, today = SL.today(), base = SL.parseKey(today), d0 = new Date(base.getFullYear(), base.getMonth() + st.monthOff, 1);
    var y = d0.getFullYear(), m = d0.getMonth(), last = SL.lastDom(y, m), ws = SL.doc.settings.weekStart, lead = (d0.getDay() - ws + 7) % 7, cells = [], i;
    var dows = []; for (i = 0; i < 7; i++) dows.push(SL.DN[(ws + i) % 7].slice(0, 1));
    for (i = 0; i < lead; i++) cells.push(h`<div class="mcell out"></div>`);
    for (i = 1; i <= last; i++) {
      var k = y + '-' + SL.pad(m + 1) + '-' + SL.pad(i), past = k < today, n = SL.thingsOn(k).length, bills = SL.doc.settings.hidden.money ? 0 : SL.billsOn(k).length;
      var stars = (SL.dayPeek(k).stars || []).length;
      cells.push(h`<button class="mcell ${k === today ? 'today' : ''}" data-act="monthDay" data-day="${k}" aria-label="${SL.dayName(k)} ${SL.monthDay(k)}, ${daySummary(k)}"><span class="dn">${i}</span>
        ${past ? h`<svg viewBox="0 0 18 18" aria-hidden="true">${stars ? h`<circle class="ms-night" cx="9" cy="9" r="7"/>` : h`<circle class="ms-out" cx="9" cy="9" r="7" style="opacity:.2"/>`}</svg>${stars ? h`<span class="sc">${stars}</span>` : ''}` : sunCell(n, k === today)}
        ${bills && !past ? h`<span class="bsq"></span>` : ''}</button>`);
    }
    return h`<div class="title-row"><h1 class="title">${SL.MN[m]}</h1><span class="meta">${y}</span></div>${segRow('month')}
      <div class="nav-row"><button class="tbtn quiet" data-act="monthNav" data-d="-1"><u>${t('earlier')}</u></button>${st.monthOff ? h`<button class="tbtn" data-act="monthNav" data-d="0"><u>${t('mo.this')}</u></button>` : ''}<button class="tbtn quiet" data-act="monthNav" data-d="1"><u>${t('later')}</u></button></div>
      <div class="mgrid" style="max-width:44rem">${dows.map(function (x) { return h`<div class="dow" aria-hidden="true">${x}</div>`; })}${cells}</div>
      <p class="note-line">${t('mo.key')}</p>`;
  }
  SL.acts.monthNav = function (b) { var d = +b.dataset.d; SL.state.monthOff = d === 0 ? 0 : SL.state.monthOff + d; SL.render(); };
  SL.acts.monthDay = function (b) {
    var k = b.dataset.day, today = SL.today();
    if (k < today) { SL.go('night/' + k); return; }
    SL.layer.open({
      label: SL.dayName(k) + ' ' + SL.monthDay(k), live: true,
      render: function () {
        var th = SL.thingsOn(k), bills = SL.doc.settings.hidden.money ? [] : SL.billsOn(k);
        return h`<div class="layer-top"><h2 class="layer-title">${SL.dayName(k)}, ${SL.monthDay(k)}</h2><button class="tbtn" data-act="layerClose"><u>${t('done')}</u></button></div>
          <div class="rows">${th.map(function (x) { return SL.rowHtml(x, { drag: false }); })}${bills.map(function (b2) { return h`<div class="row"><div class="rbody"><span class="ttl"><span>${b2.name}</span></span><span class="sub">${t('bill.due')}</span></div><span class="amt">${SL.money(+b2.amount)}</span></div>`; })}</div>
          ${!th.length && !bills.length ? h`<p class="empty">${t('day.empty')}</p>` : ''}
          ${SL.addField(k, t('add.day', { day: SL.dayWords(k) }))}
          <div class="cap-foot"><span></span><button class="tbtn quiet" data-act="openDay" data-day="${k}"><u>${t('mo.open')}</u></button></div>`;
      }
    });
  };
  SL.acts.openDay = function (b) { var n = SL.diffDays(SL.today(), b.dataset.day); SL.layer.close(true); if (n < 0) { SL.go('night/' + b.dataset.day); return; } SL.state.viewDay = n; SL.go('today'); SL.state.viewDay = n; SL.render(); };

  /* ---------- back: the almanac ---------- */
  function backView() {
    var today = SL.today(), last = SL.addDays(today, -1), d = SL.dayPeek(last), keys = SL.stars.yearDays(), tot = SL.stars.totals(keys);
    var any = Object.keys(SL.doc.days).some(function (k) { var x = SL.doc.days[k]; return k < today && ((x.stars || []).length || x.note || x.feel); });
    var head = h`<div class="title-row"><h1 class="title">${t('back.title')}</h1></div>${segRow('back')}`;
    if (!any) return h`${head}<p class="empty">${t('back.empty')}</p>`;
    var base = SL.parseKey(today), y = base.getFullYear(), m = base.getMonth(), ws = SL.doc.settings.weekStart, lead = (new Date(y, m, 1).getDay() - ws + 7) % 7, cells = [], nN = 0, nL = 0, i;
    for (i = 0; i < lead; i++) cells.push(h`<span class="pad"></span>`);
    for (i = 1; i <= base.getDate(); i++) {
      var k = y + '-' + SL.pad(m + 1) + '-' + SL.pad(i), dd = SL.dayPeek(k), ns = (dd.stars || []).length; nN++; nL += ns;
      cells.push(h`<button data-act="go" data-to="night/${k}" aria-label="${SL.monthDay(k)}, ${SL.plural(ns, 'light', 'lights')}${dd.feel ? ', ' + t('feel.' + dd.feel) : ''}"><canvas data-night="${k}" data-mini="1"></canvas></button>`);
    }
    var ln = (d.stars || []).length;
    var lastB = h`<h2 class="word">${t('back.last')}</h2>
      <button class="lastnight" data-act="go" data-to="night/${last}" aria-label="${t('back.last')}, ${SL.plural(ln, 'light', 'lights')}"><canvas class="night" data-night="${last}" style="height:160px"></canvas>
        <span class="cap2"><i>${d.note ? d.note.split('\n')[0].slice(0, 90) : t(ln ? 'back.nonote' : 'night.quiet')}</i><span class="meta">${SL.plural(ln, 'light', 'lights')}${d.feel ? ' · ' + t('feel.' + d.feel) : ''}</span></span></button>`;
    var monthB = h`<h2 class="word">${t('back.month')}<span class="count">${t('back.month.count', { nights: nN, lights: nL })}</span></h2>
      <div class="nights">${cells}</div>`;
    var yearB = h`<h2 class="word">${t('back.year')}<span class="count">${t('back.totals.short', { lights: tot.lights.toLocaleString('en-US'), hours: Math.round(tot.focus / 60) })}</span></h2>
      <div class="yearwrap" id="yearwrap"><canvas id="year" role="img" aria-label="${t('back.year.aria', { lights: tot.lights, nights: tot.nights })}"></canvas><div class="yearcur" id="yearcur"></div></div>
      <div class="yearfoot"><p class="yearlab" id="yearlab">${t('back.year.hint')}</p>
      <div class="feelkey">${['bright', 'fair', 'hazy', 'heavy'].map(function (f) { return h`<span><i style="background:${SL.stars.YFEEL[f]}"></i>${t('feel.' + f)}</span>`; })}<span><i style="background:${SL.stars.YFEEL.none}"></i>${t('back.quietkey')}</span></div></div>
      <p class="lede" style="padding-top:1rem;color:var(--ink)">${t('back.totals', { lights: tot.lights.toLocaleString('en-US'), hours: Math.round(tot.focus / 60), nights: tot.notes })}</p>
      <p class="foot"><button class="tbtn" data-act="poster"><u>${t('back.save')}</u></button></p>`;
    if (window.innerWidth >= 900) return h`${head}${yearB}<div class="two back2"><div>${lastB}</div><div>${monthB}</div></div>`;
    return h`${head}${lastB}${monthB}${yearB}`;
  }
  function yearLabel(k) {
    var d = SL.dayPeek(k), n = (d.stars || []).length;
    return SL.monthDayShort(k) + ' · ' + SL.plural(n, 'light', 'lights') + (d.feel ? ' · ' + t('feel.' + d.feel) : '') + (d.overcast ? ' · ' + t('sky.overcast').toLowerCase() : '');
  }
  function drawNights() {
    $$('canvas[data-night]').forEach(function (c) { var mini = c.dataset.mini === '1'; SL.stars.night(c, SL.dayPeek(c.dataset.night), mini ? { mini: true, max: 12, k: 0.8, top: 0.14, bottom: 0.82 } : { k: 1.25 }); });
  }
  function bindYear() {
    var c = $('#year'); if (!c) return;
    SL.stars.year(c);
    var wrap = $('#yearwrap'), cur = $('#yearcur'), lab = $('#yearlab');
    function show(e) {
      var hit = SL.stars.yearAt(c, e.clientX, e.clientY); if (!hit) return;
      cur.style.display = 'block'; cur.style.left = hit.x + 'px'; cur.style.top = hit.y0 + 'px'; cur.style.height = hit.h + 'px';
      lab.textContent = yearLabel(hit.key); SL.state.yearSel = hit.key;
    }
    wrap.addEventListener('pointermove', show); wrap.addEventListener('pointerdown', show);
    wrap.addEventListener('click', function () { if (SL.state.yearSel && lab.dataset.k === SL.state.yearSel) SL.go('night/' + SL.state.yearSel); lab.dataset.k = SL.state.yearSel || ''; });
    if (SL.q('yearcur')) { var r = c.getBoundingClientRect(); show({ clientX: r.left + r.width * 0.62, clientY: r.top + 20 }); }
  }
  SL.acts.poster = function () {
    var go = function () {
      var c = SL.stars.poster(), name = 'my-year-in-light.png';
      c.toBlob(function (b) {
        if (!b) return;
        try { var f = new File([b], name, { type: 'image/png' }); if (navigator.canShare && navigator.canShare({ files: [f] }) && /iPhone|iPad|iPod|Android/.test(navigator.userAgent)) { navigator.share({ files: [f] }).catch(function () { }); return; } } catch (e) { }
        var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
        SL.toast(t('toast.poster'));
      }, 'image/png');
    };
    if (document.fonts && document.fonts.load) Promise.all([document.fonts.load('italic 400 150px Fraunces'), document.fonts.load('600 40px Manrope')]).then(go, go); else go();
  };

  SL.views.days = function (r) { return r.tab === 'month' ? monthView() : r.tab === 'back' ? backView() : weekView(); };
  SL.after.days = function (r) { if (r.tab === 'back') { drawNights(); bindYear(); } };

  /* ---------- a night ---------- */
  SL.views.night = function (r) {
    var k = r.arg, today = SL.today(); if (k >= today) k = SL.addDays(today, -1);
    var d = SL.dayPeek(k), stars = d.stars || [], rh = SL.doc.rhythms.filter(function (x) { return d.rhythms && d.rhythms[x.id]; });
    return h`<div class="nightpage" style="max-width:40rem"><div class="nav-row"><button class="tbtn quiet" data-act="go" data-to="days/back"><u>${t('seg.back')}</u></button><span style="flex:1"></span><button class="tbtn quiet" data-act="go" data-to="night/${SL.addDays(k, -1)}"><u>${t('earlier')}</u></button>${SL.addDays(k, 1) < today ? h`<button class="tbtn quiet" data-act="go" data-to="night/${SL.addDays(k, 1)}"><u>${t('later')}</u></button>` : h`<button class="tbtn quiet" data-act="go" data-to="today"><u>${t('today')}</u></button>`}</div>
      <h1 class="title">${SL.dayName(k)}</h1><p class="lede">${SL.monthDay(k)}, ${k.slice(0, 4)}</p>
      <div style="position:relative;margin-top:1rem" id="nightwrap"><canvas class="night" id="nightsky" data-night="${k}" style="height:260px" role="img" aria-label="${SL.plural(stars.length, 'light', 'lights')}"></canvas></div>
      <p class="empty" style="padding-top:1rem">${stars.length ? (stars.length === 1 ? t('sky.light1') : t('sky.lights', { n: stars.length })) + (d.overcast ? '. ' + t('night.wasoc') : '.') : t('night.quiet')}</p>
      ${stars.length ? h`<h2 class="word">${t('night.did')}</h2><ul class="rows">${stars.map(function (s) { return h`<li class="row"><div class="rbody"><span class="ttl"><span>${s.title}</span></span></div>${s.focus ? h`<span class="meta">${t('night.focus', { dur: SL.fmtDur(s.focus) })}</span>` : ''}</li>`; })}</ul>` : ''}
      ${rh.length ? h`<h2 class="word">${t('seg.rhythms')}</h2><p class="lede">${rh.map(function (x) { return x.name; }).join(' · ')}</p>` : ''}
      ${d.focus ? h`<h2 class="word">${t('night.focused')}</h2><p class="lede">${SL.fmtDur(d.focus)}</p>` : ''}
      <h2 class="word" id="feel-q">${t('night.feel.past')}</h2>
      <div class="words" role="group" aria-labelledby="feel-q">${['bright', 'fair', 'hazy', 'heavy'].map(function (f) { return h`<button data-act="feel" data-day="${k}" data-f="${f}" aria-pressed="${d.feel === f}">${t('feel.' + f)}</button>`; })}</div>
      <h2 class="word">${t('night.line.past')}</h2>
      <textarea class="area" rows="4" data-fk="nn-${k}" data-oninput="dayNote" data-day="${k}" placeholder="${t('night.ph')}" aria-label="${t('night.line.past')}">${d.note || ''}</textarea></div>`;
  };
  SL.after.night = function () {
    var c = $('#nightsky'); if (!c) return;
    var k = c.dataset.night, d = SL.dayPeek(k); SL.stars.night(c, d, { k: 1.5 });
    c.onclick = function (e) {
      var old = $('#nightwrap .starlab'); if (old) old.remove();
      var hit = SL.stars.hit(e.clientX, e.clientY, c, d.stars || [], { top: 0.1, bottom: 0.8 }); if (!hit) return;
      var lab = document.createElement('div'); lab.className = 'starlab'; lab.textContent = hit.s.title; lab.style.left = SL.clamp(hit.x, 70, c.clientWidth - 70) + 'px'; lab.style.top = hit.y + 'px'; $('#nightwrap').appendChild(lab); SL.say(hit.s.title);
    };
    if (SL.q('starlab') && (d.stars || []).length) { var s = d.stars[0], p = SL.stars.pos(s.id, c.clientWidth, c.clientHeight, 0.1, 0.8), r = c.getBoundingClientRect(); c.onclick({ clientX: r.left + p.x, clientY: r.top + p.y }); }
  };
})();
