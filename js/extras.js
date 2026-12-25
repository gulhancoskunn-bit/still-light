/* Still Light · extras: capture, thing editor, rhythm editor, settings, backup, first run, install card. */
(function () {
  'use strict';
  var SL = window.SL, h = SL.h, t = SL.t, $ = SL.$, $$ = SL.$$;

  /* a time field in our own type: reads "7:30 am", "19:00", "noon". On touch screens the system time wheel sits over it. */
  SL.parseClock = function (v, guess) {
    v = String(v || '').trim().toLowerCase().replace(/\s+/g, '');
    if (v === 'noon') return '12:00'; if (v === 'midnight') return '00:00';
    var m = /^(\d{1,2})(?:[:.](\d{2}))?(a|p)?\.?(?:m\.?)?$/.exec(v) || /^(\d{1,2})(\d{2})(a|p)?\.?(?:m\.?)?$/.exec(v); if (!m) return null;
    var hh = +m[1], mm = +(m[2] || 0); if (mm > 59) return null;
    if (m[3]) { if (hh < 1 || hh > 12) return null; hh = hh % 12 + (m[3] === 'p' ? 12 : 0); }
    else if (hh > 23) return null;
    /* in the editor, a bare 1 to 6 means the afternoon, as it does in Capture; "03:30" stays early */
    else if (guess && hh >= 1 && hh <= 6 && m[1].charAt(0) !== '0') hh += 12;
    return SL.pad(hh) + ':' + SL.pad(mm);
  };
  SL.timeField = function (o) {
    return SL.h`<span class="timef"><input type="text" class="ttxt" ${o.id ? SL.raw('id="' + o.id + '"') : ''} value="${o.value ? SL.fmtTime(o.value) : ''}" placeholder="${o.ph || ''}" data-onchange="timeTxt" data-onkeydown="timeKey" data-to="${o.act}" data-k="${o.k || ''}" data-v="${o.value || ''}" data-guess="${o.guess ? '1' : ''}" ${o.fk ? SL.raw('data-fk="' + o.fk + '" data-nokeep') : ''} ${o.labelledby ? SL.raw('aria-labelledby="' + o.labelledby + '"') : ''} autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="8"><input type="time" class="tin" tabindex="-1" aria-hidden="true" value="${o.value || ''}" data-onchange="${o.act}" data-k="${o.k || ''}" step="${o.step || 300}"></span>`;
  };
  SL.acts.timeTxt = function (el) {
    var v = SL.parseClock(el.value, el.dataset.guess === '1'), to = SL.acts[el.dataset.to];
    if (v == null && el.value.trim() === '' && el.dataset.to === 'edTime') { to({ value: '', dataset: el.dataset }); return; }
    if (v == null) { el.value = el.dataset.v ? SL.fmtTime(el.dataset.v) : ''; return; }
    el.dataset.v = v; el.value = SL.fmtTime(v); to({ value: v, dataset: el.dataset });
  };
  SL.acts.timeKey = function (el, e) { if (e.key === 'Enter') { e.preventDefault(); el.blur(); } };

  /* =========================== CAPTURE =========================== */
  var cap = null;
  /* what is being typed in Capture is kept until it is saved: closing the sheet, a dead tab or an update must not lose it */
  var DKEY = 'stilllight.v1.draft', draftMem = '';
  function draftGet() { if (SL.demo) return draftMem; try { return localStorage.getItem(DKEY) || draftMem; } catch (e) { return draftMem; } }
  function draftSet(v) { draftMem = v || ''; if (SL.demo) return; try { if (v) localStorage.setItem(DKEY, v); else localStorage.removeItem(DKEY); } catch (e) { } }
  SL.captureDraft = draftGet;
  function capParse() {
    var txt = ($('#cap-field') || {}).value || '', items = SL.parse(txt, cap.ctx), old = cap.over;
    items.forEach(function (it) { var o = old[it.raw]; if (o) { for (var k in o) it[k] = o[k]; } });
    cap.items = items; return items;
  }
  function capList() {
    var items = capParse(), list = $('#cap-list'), btn = $('#cap-save'); if (!list) return;
    list.innerHTML = h`${items.map(function (it, i) { return h`<div class="row"><div class="rbody"><span class="ttl"><span>${it.title}</span></span></div><button class="dest" data-act="capDest" data-i="${i}" aria-label="${t('cap.change', { title: it.title, dest: SL.destLabel(it) })}"><u>${SL.destLabel(it)}</u></button></div>`; })}`.s;
    btn.textContent = items.length ? (items.length === 1 ? t('cap.keep1') : t('cap.keepn', { n: items.length })) : t('cap.keep0');
    btn.disabled = !items.length;
  }
  SL.capture = {
    open: function (ctx) {
      if (SL.layer.top()) return;
      cap = { ctx: ctx || {}, over: {}, items: [] };
      SL.layer.open({
        cls: 'tall from-sky', label: t('cap.title'),
        render: function () {
          var c = cap.ctx, where = c.at ? t('cap.at', { time: SL.fmtTime(c.at), day: SL.dayWords(c.day || SL.today()).toLowerCase() }) : '';
          return h`<div class="layer-top"><h2 class="layer-title">${t('cap.title')}</h2><button class="tbtn quiet" data-act="layerClose"><u>${t('close')}</u></button></div>
            ${where ? h`<p class="meta" style="padding-bottom:.5rem">${where}</p>` : ''}
            <textarea id="cap-field" class="cap-field" rows="3" data-fk="cap" data-oninput="capInput" data-onkeydown="capKey" placeholder="${t('cap.ph')}" aria-label="${t('cap.title')}" autofocus autocapitalize="sentences" maxlength="2000">${cap.ctx.q || draftGet()}</textarea>
            <p class="cap-hint">${t('cap.mic')}</p>
            <div class="cap-list rows" id="cap-list" aria-live="polite"></div>
            <div class="cap-foot"><span class="cap-hint">${t('cap.later')}</span><button class="fbtn" id="cap-save" data-act="capSave" disabled>${t('cap.keep0')}</button></div>`;
        },
        after: function () { capList(); }
      });
    }
  };
  SL.acts.capture = function () { SL.capture.open({}); };
  SL.acts.capInput = function (el) { draftSet(el && el.value != null ? el.value : ($('#cap-field') || {}).value || ''); capList(); };
  SL.acts.capKey = function (el, e) {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); SL.acts.capSave(); }
    else if (e.key === 'Enter' && !e.shiftKey && /\n\s*$/.test(el.value) && el.value.trim()) { e.preventDefault(); SL.acts.capSave(); }
    else if (e.key === 'Enter' && !e.shiftKey && el.value.trim() && el.value.indexOf('\n') < 0 && el.selectionStart === el.value.length && cap.enterOnce) { e.preventDefault(); SL.acts.capSave(); }
    else if (e.key === 'Enter' && !e.shiftKey && el.value.trim() && el.selectionStart === el.value.length) { e.preventDefault(); SL.acts.capSave(); }
  };
  SL.acts.capDest = function (el) {
    var it = cap.items[+el.dataset.i]; if (!it) return;
    SL.destNext(it); cap.over[it.raw] = { kind: it.kind, list: it.list, day: it.day, amount: it.amount, billDay: it.billDay, body: it.body, changed: true, _amount: it._amount };
    capList(); var b = $$('#cap-list .dest')[+el.dataset.i]; if (b) b.focus();
  };
  SL.acts.capSave = function () {
    var items = capParse(); if (!items.length) return;
    var fr = $('#cap-field').getBoundingClientRect(), from = { x: fr.left + 40, y: fr.top + 20 };
    draftSet('');
    SL.layer.close();
    if (SL.route.place === 'today' && SL.state.viewDay !== 0 && !cap.ctx.day) SL.state.viewDay = 0;
    var res = SL.applyCapture(items);
    if (!res || SL.calm()) return;
    var sky = $('#sky'), skyOn = sky.offsetParent !== null, sr = sky.getBoundingClientRect();
    res.made.forEach(function (m, i) {
      var to;
      if (skyOn && m.th && m.th.at && m.th.day === SL.arc.viewKey()) { var a = SL.arc.pt(SL.arc.pp(m.th.at)); to = { x: sr.left + a.x, y: sr.top + a.y }; }
      else {
        var tab = $$('#bar .tab, #topnav .tab').filter(function (x) { return x.offsetParent !== null && x.dataset.to === (m.it.kind === 'bill' || m.it.kind === 'spent' ? 'money' : m.it.kind === 'thing' ? 'days' : 'keep'); })[0];
        if (m.it.kind === 'thing' && m.th && m.th.day === SL.today()) tab = null;
        if (tab) { var tr = tab.getBoundingClientRect(); to = { x: tr.left + tr.width / 2, y: tr.top + tr.height / 2 }; if (i === 0 || m.it.kind !== 'thing') setTimeout(function () { tab.classList.add('pulse'); setTimeout(function () { tab.classList.remove('pulse'); }, 720); }, 600 + i * 60); }
        else to = { x: from.x + 60, y: window.innerHeight * 0.62 };
      }
      SL.spark(from, to, { delay: i * 60, ms: 640, lift: 60, fade: true });
    });
  };

  /* =========================== THING EDITOR =========================== */
  var ed = null;
  function edThing() { return ed ? SL.thing(ed.id) : null; }
  function edReal() { var th = edThing(); if (!th) return null; th = SL.realize(th); return th; }
  function wordsRow(act, opts, cur, label) {
    return h`<div class="words" role="group" aria-label="${label}">${opts.map(function (o) { return h`<button data-act="${act}" data-v="${o[0]}" aria-pressed="${String(cur) === String(o[0])}">${o[1]}</button>`; })}</div>`;
  }
  SL.editor = {
    open: function (id, fresh) {
      if (!id) { var th = SL.newThing(fresh || {}); if (!th.day && !th.list) th.loose = true; SL.doc.things.push(th); id = th.id; }
      ed = { id: id, pick: false, other: false, isNew: !!fresh };
      SL.layer.open({
        cls: 'tall', label: t('ed.label'), live: false,
        render: function () {
          var th = edThing(); if (!th) return h``;
          var k = SL.today(), tm = SL.addDays(k, 1), when = th.day === k ? 'today' : th.day === tm ? 'tomorrow' : th.day ? 'pick' : 'none';
          if (ed.pick) when = 'pick';
          var rep = SL.repeatOf(th) || 'never', durs = [5, 15, 30, 60, 120], dOther = th.mins && durs.indexOf(th.mins) < 0;
          return h`<div class="layer-top"><span class="meta">${th.from ? t('ed.from', { day: SL.dayWords(th.from) }) : (th.done ? t('ed.done') : '')}</span><button class="tbtn" data-act="layerClose"><u>${t('done')}</u></button></div>
            <textarea class="bigtitle" rows="1" data-fk="ed-title" data-oninput="edTitle" data-onkeydown="edTitleKey" placeholder="${t('ed.title.ph')}" aria-label="${t('ed.title')}" maxlength="300" ${ed.isNew ? SL.raw('autofocus') : ''}>${th.title}</textarea>
            <div class="field"><span class="lab">${t('ed.when')}</span><div class="ctl">${wordsRow('edWhen', [['today', t('today')], ['tomorrow', t('tomorrow')], ['pick', when === 'pick' && th.day && !ed.pick ? SL.monthDayShort(th.day) : t('ed.pick')], ['none', t('ed.noday')]], when, t('ed.when'))}
              ${when === 'pick' ? h`<input type="date" data-fk="ed-date" data-nokeep data-onchange="edDate" value="${th.day ? (th.at ? SL.calDayOf(th.day, th.at) : th.day) : ''}" aria-label="${t('ed.pick')}">` : ''}</div></div>
            <div class="field"><label for="ed-time">${t('ed.time')}</label><div class="ctl">${SL.timeField({ id: 'ed-time', value: th.at, act: 'edTime', fk: 'ed-time', ph: t('ed.time.ph'), guess: true })}<button class="tbtn quiet" id="ed-notime" data-act="edNoTime" ${th.at ? '' : SL.raw('hidden')}><u>${t('ed.notime')}</u></button></div></div>
            <div class="field"><span class="lab">${t('ed.long')}</span><div class="ctl">${wordsRow('edMins', [[5, '5'], [15, '15'], [30, '30'], [60, '1 h'], [120, '2 h'], ['other', dOther ? SL.fmtDur(th.mins) : t('ed.other')]], dOther ? 'other' : (th.mins || ''), t('ed.long'))}
              ${ed.other ? h`<input class="uline num" style="width:6rem" type="number" inputmode="numeric" min="1" max="720" data-fk="ed-mins" data-onchange="edMinsOther" value="${th.mins || ''}" placeholder="${t('focus.minutes')}" aria-label="${t('focus.minutes')}">` : ''}</div></div>
            <div class="field"><span class="lab">${t('ed.size')}</span><div class="ctl">${wordsRow('edSize', [['s', t('size.s')], ['m', t('size.m')], ['b', t('size.b')]], th.size || '', t('ed.size'))}</div></div>
            <div class="field"><span class="lab">${t('ed.repeats')}</span><div class="ctl">${wordsRow('edRepeat', [['never', t('rep.never')], ['day', t('rep.day')], ['weekdays', t('rep.weekdays')], ['week', t('rep.week')], ['month', t('rep.month')], ['year', t('rep.year')]], rep, t('ed.repeats'))}</div></div>
            <div class="field"><span class="lab">${t('ed.list')}</span><div class="ctl">${wordsRow('edList', [['', t('ed.nolist')]].concat(SL.doc.lists.map(function (l) { return [l.id, l.name]; })), th.list || '', t('ed.list'))}</div></div>
            <div class="srow"><span class="sl" id="ed-m">${t('ed.matters')}<small>${t('ed.matters.sub')}</small></span><button class="switch" role="switch" aria-checked="${th.matters ? 'true' : 'false'}" aria-labelledby="ed-m" data-act="edMatters"></button></div>
            <textarea class="area" rows="3" data-fk="ed-note" data-oninput="edNote" placeholder="${t('ed.note.ph')}" aria-label="${t('ed.note')}" maxlength="4000">${th.note || ''}</textarea>
            <div class="cap-foot"><button class="tbtn" data-act="edStay"><u>${t('stay')}</u></button><button class="tbtn quiet" data-act="edGo"><u>${t('to.letgo')}</u></button></div>`;
        },
        after: function (card) { var ta = $('.bigtitle', card); if (ta) { ta.style.height = 'auto'; ta.style.height = ta.scrollHeight + 'px'; } },
        onClose: function () {
          var th = edThing();
          if (th && !th.virtual && !th.title.trim()) SL.removeThing(th);
          else if (th && !th.virtual && !th.day && !th.list && !th.done) th.loose = true;
          ed = null; SL.save();
        }
      });
    }
  };
  SL.acts.edit = function (el) { var row = el.closest('[data-id]'); if (row) SL.editor.open(row.dataset.id); };
  function edSet(fn, noRefresh) { var th = edReal(); if (!th) return; fn(th); SL.save(); if (!noRefresh) SL.layer.refresh(); }
  SL.acts.edTitle = function (el) { edSet(function (th) { th.title = el.value.replace(/\n/g, ' '); }, true); el.style.height = 'auto'; el.style.height = el.scrollHeight + 'px'; };
  SL.acts.edTitleKey = function (el, e) { if (e.key === 'Enter') { e.preventDefault(); SL.layer.close(); SL.render(); } };
  SL.acts.edNote = function (el) { edSet(function (th) { th.note = el.value; }, true); };
  SL.acts.edWhen = function (b) {
    var v = b.dataset.v, k = SL.today();
    ed.pick = v === 'pick';
    edSet(function (th) {
      if (v === 'today') { th.day = k; th.loose = false; }
      else if (v === 'tomorrow') { th.day = SL.addDays(k, 1); th.loose = false; }
      else if (v === 'none') { th.day = null; th.at = null; if (!th.list) th.loose = true; if (th.repeat) th.repeat = null; }
      else if (!th.day) { th.day = k; th.loose = false; }
      /* the first day of a repeat is the series: when it moves, the series starts from the new day */
      if (th.repeat && th.day) th.repeat.anchor = th.day;
    });
  };
  /* A date typed digit by digit fires on every key. Take each valid one, and never redraw the field under the fingers. */
  SL.acts.edDate = function (el) {
    if (!/^20\d\d-\d\d-\d\d$/.test(el.value)) return;
    edSet(function (th) { th.day = th.at ? SL.appDayFor(el.value, th.at) : el.value; th.loose = false; if (th.repeat) th.repeat.anchor = th.day; }, true);
  };
  SL.acts.edTime = function (el) {
    var had = !!(edThing() || {}).at, picked = $('[data-fk="ed-date"]');
    edSet(function (th) {
      var cal = picked && /^20\d\d-\d\d-\d\d$/.test(picked.value) ? picked.value : null;
      th.at = /^\d\d:\d\d/.test(el.value) ? el.value.slice(0, 5) : null;
      if (th.at && !th.day) { th.day = SL.today(); th.loose = false; }
      else if (cal) { th.day = th.at ? SL.appDayFor(cal, th.at) : cal; if (th.repeat) th.repeat.anchor = th.day; }
    }, true);
    var nt = $('#ed-notime'), now = !!(edThing() || {}).at; if (nt) nt.hidden = !now;
    if (!now) { var tx = $('#ed-time'); if (tx) { tx.value = ''; tx.dataset.v = ''; } }
    if (had !== now && !now) SL.layer.refresh();
  };
  SL.acts.edNoTime = function () { edSet(function (th) { th.at = null; }); };
  SL.acts.edMins = function (b) { var v = b.dataset.v; if (v === 'other') { ed.other = !ed.other; SL.layer.refresh(); var i = $('[data-fk="ed-mins"]'); if (i) i.focus(); return; } ed.other = false; edSet(function (th) { th.mins = th.mins === +v ? null : +v; }); };
  SL.acts.edMinsOther = function (el) { var v = Math.round(+el.value); edSet(function (th) { th.mins = v >= 1 && v <= 720 ? v : null; }); };
  SL.acts.edSize = function (b) { edSet(function (th) { th.size = th.size === b.dataset.v ? null : b.dataset.v; }); };
  SL.acts.edRepeat = function (b) { var v = b.dataset.v; edSet(function (th) { if (!th.day) { th.day = SL.today(); th.loose = false; } SL.setRepeat(th, v === 'never' ? null : v); }); };
  SL.acts.edList = function (b) { edSet(function (th) { th.list = b.dataset.v || null; if (th.list) th.loose = false; else if (!th.day) th.loose = true; }); };
  SL.acts.edMatters = function () {
    var th = edReal(); if (!th) return;
    if (!th.matters && th.day) {
      var others = SL.thingsOn(th.day).filter(function (x) { return x.matters && !x.done && x.id !== th.id; });
      if (others.length >= 3) {
        SL.menu(t('ed.three'), others.map(function (o) { return { label: t('ed.swap', { title: o.title }), fn: function () { var r = SL.realize(SL.thing(o.id)); r.matters = false; th.matters = true; SL.save(); SL.layer.refresh(); } }; }).concat([{ label: t('ed.keep3') }]));
        return;
      }
    }
    th.matters = !th.matters; SL.save(); SL.layer.refresh();
  };
  SL.acts.edStay = function () { var id = ed.id; SL.layer.close(); SL.focusUI.start(id); };
  SL.acts.edGo = function () {
    var th = edThing(); if (!th) return; var title = th.title;
    var go = function (all) {
      var snap = JSON.stringify(SL.doc), x = SL.thing(th.id) || th;
      if (all) SL.moveSeries(x, 'go'); else if (SL.repeatOf(x)) SL.removeThing(SL.single(x)); else SL.removeThing(x);
      ed = null; SL.layer.close(true); SL.save(); SL.render();
      SL.snapToast(t('toast.gone'), snap);
    };
    if (SL.repeatOf(th)) { SL.menu(t('rep.ask', { title: title }), [{ label: t('rep.just'), fn: function () { go(false); } }, { label: t('rep.all'), fn: function () { go(true); } }]); return; }
    go(false);
  };

  /* =========================== RHYTHM EDITOR =========================== */
  var red = null;
  function rGet() { return SL.doc.rhythms.filter(function (r) { return r.id === red; })[0]; }
  SL.acts.rhythmNew = function () { var r = { id: SL.uid(), name: '', part: 'morning', days: [0, 1, 2, 3, 4, 5, 6], overcast: false, created: SL.now().toISOString(), ex: false }; SL.doc.rhythms.push(r); openRhythm(r.id, true); };
  SL.acts.rhythmEdit = function (el) { openRhythm(el.dataset.rid); };
  function openRhythm(id, fresh) {
    red = id;
    SL.layer.open({
      label: t('re.label'),
      render: function () {
        var r = rGet(); if (!r) return h``;
        var order = SL.doc.settings.weekStart === 1 ? [1, 2, 3, 4, 5, 6, 0] : [0, 1, 2, 3, 4, 5, 6];
        return h`<div class="layer-top"><h2 class="layer-title">${t('re.title')}</h2><button class="tbtn" data-act="layerClose"><u>${t('done')}</u></button></div>
          <input class="bigtitle" type="text" data-fk="re-name" data-oninput="reName" data-onkeydown="edTitleKey" placeholder="${t('re.ph')}" aria-label="${t('re.name')}" value="${r.name}" maxlength="120" ${fresh ? SL.raw('autofocus') : ''}>
          <div class="field"><span class="lab">${t('re.when')}</span><div class="ctl">${wordsRow('rePart', [['morning', t('part.morning')], ['midday', t('part.midday')], ['evening', t('part.evening')], ['any', t('part.any')]], r.part || 'any', t('re.when'))}</div></div>
          <div class="field"><span class="lab">${t('re.days')}</span><div class="ctl"><div class="words" role="group" aria-label="${t('re.days')}">${order.map(function (d) { return h`<button data-act="reDay" data-d="${d}" aria-pressed="${r.days.indexOf(d) >= 0}" aria-label="${SL.DN[d]}">${SL.DN[d].slice(0, 2)}</button>`; })}</div></div></div>
          <div class="srow"><span class="sl" id="re-o">${t('re.overcast')}<small>${t('re.overcast.sub')}</small></span><button class="switch" role="switch" aria-checked="${r.overcast ? 'true' : 'false'}" aria-labelledby="re-o" data-act="reOvercast"></button></div>
          <div class="cap-foot"><span class="moonrow">${SL.raw(SL.moonSvg(SL.moon(r) / 28))}<span class="meta">${t('moon.of', { n: SL.moon(r) })}</span></span><button class="tbtn quiet" data-act="reGo"><u>${t('to.letgo')}</u></button></div>`;
      },
      onClose: function () { var r = rGet(); if (r && !r.name.trim()) SL.doc.rhythms = SL.doc.rhythms.filter(function (x) { return x !== r; }); red = null; SL.save(); }
    });
  }
  SL.acts.reName = function (el) { var r = rGet(); if (r) { r.name = el.value; SL.save(); } };
  SL.acts.rePart = function (b) { var r = rGet(); r.part = b.dataset.v; SL.save(); SL.layer.refresh(); };
  SL.acts.reDay = function (b) { var r = rGet(), d = +b.dataset.d, i = r.days.indexOf(d); if (i >= 0) { if (r.days.length > 1) r.days.splice(i, 1); } else r.days.push(d); SL.save(); SL.layer.refresh(); };
  SL.acts.reOvercast = function () { var r = rGet(); r.overcast = !r.overcast; SL.save(); SL.layer.refresh(); };
  SL.acts.reGo = function () { var r = rGet(), snap = JSON.stringify(SL.doc); SL.doc.rhythms = SL.doc.rhythms.filter(function (x) { return x !== r; }); red = null; SL.layer.close(); SL.save(); SL.render(); SL.snapToast(t('toast.gone'), snap); };

  /* =========================== SETTINGS =========================== */
  function sw(key, label, sub, on) { return h`<div class="srow"><span class="sl" id="s-${key}">${label}${sub ? h`<small>${sub}</small>` : ''}</span><button class="switch" role="switch" aria-checked="${on ? 'true' : 'false'}" aria-labelledby="s-${key}" data-act="setSwitch" data-k="${key}"></button></div>`; }
  function timeRow(key, label, sub) {
    var v = SL.doc.settings[key];
    return h`<div class="srow"><span class="sl" id="s-${key}">${label}${sub ? h`<small>${sub}</small>` : ''}</span><span class="stepper"><button data-act="setTimeStep" data-k="${key}" data-d="-15" aria-label="${t('set.earlier')}">−</button>${SL.timeField({ value: v, act: 'setTime', k: key, fk: 'set-' + key, labelledby: 's-' + key, step: 900 })}<button data-act="setTimeStep" data-k="${key}" data-d="15" aria-label="${t('set.later')}">+</button></span></div>`;
  }
  function back() { return h`<p><button class="tbtn quiet" data-act="go" data-to="settings/main"><u>${t('set.back')}</u></button></p>`; }
  SL.views.settings = function (r) {
    var s = SL.doc.settings, hasEx = JSON.stringify(SL.doc).indexOf('"ex":true') >= 0;
    if (r.tab === 'limits') return h`${back()}<h1 class="title">${t('lim.title')}</h1><ul class="prose" style="margin-top:1rem">${SL.S['lim.items'].map(function (x) { return h`<li>${x}</li>`; })}</ul>`;
    if (r.tab === 'keys') return h`${back()}<h1 class="title">${t('keys.title')}</h1><div class="keys" style="margin-top:1rem">${SL.S['keys.items'].map(function (x) { return h`<span>${x[0].split(' ').map(function (k) { return h`<kbd>${k}</kbd> `; })}</span><span>${x[1]}</span>`; })}</div>`;
    if (r.tab === 'how') return h`${back()}<h1 class="title">${t('how.title')}</h1><div style="margin-top:.5rem">${SL.S['how.items'].map(function (x, i) { return h`<div class="how">${SL.raw(howSvg(i))}<div><b>${x[0]}</b><p>${x[1]}</p></div></div>`; })}</div>`;
    if (r.tab === 'about') return h`${back()}<h1 class="title">${t('about.title')}</h1><div class="prose" style="margin-top:1rem"><p>${t('about.1')}</p><p>${t('about.2')}</p><p>${t('about.3')}</p><p class="wm" style="margin-top:1.5rem">digitalpaper<i>Zey</i></p><p class="meta" style="margin-top:.5rem">${t('about.version', { v: SL.VERSION })}</p></div>`;
    var mem = SL.storeMode === 'memory';
    return h`<div class="title-row"><h1 class="title">${t('nav.settings')}</h1></div>
      ${mem ? h`<p class="note-line" role="alert"><b>${t('store.fail')}</b></p>` : ''}${SL.demo ? h`<p class="note-line">${t('demo.note')}</p>` : ''}
      <div class="two even"><div>
      <h2 class="word">${t('set.day')}</h2>
      ${timeRow('start', t('set.start'))}${timeRow('doneBy', t('set.doneby'), t('set.doneby.sub'))}
      <div class="srow"><span class="sl">${t('set.name')}</span><input class="uline" style="max-width:11rem;text-align:right" type="text" value="${s.name}" data-fk="set-name" data-oninput="setName" aria-label="${t('set.name')}" maxlength="40" placeholder="${t('set.name.ph')}"></div>
      <div class="srow"><span class="sl">${t('set.week')}</span>${wordsRow('setWeek', [[1, 'Monday'], [0, 'Sunday']], s.weekStart, t('set.week'))}</div>
      <div class="srow"><span class="sl">${t('set.currency')}</span><input class="uline" style="max-width:5rem;text-align:right" type="text" value="${s.currency}" data-fk="set-cur" data-oninput="setCur" aria-label="${t('set.currency')}" maxlength="4"></div>
      ${sw('currencyAfter', t('set.curafter'), null, s.currencyAfter)}
      <h2 class="word">${t('set.look')}</h2>
      <div class="srow"><span class="sl">${t('set.appearance')}</span></div>${wordsRow('setAppearance', [['follow', t('set.follow')], ['light', t('set.light')], ['dark', t('set.dark')]], s.appearance, t('set.appearance'))}
      <div class="srow"><span class="sl">${t('set.size')}</span>${wordsRow('setSize', [['S', 'S'], ['M', 'M'], ['L', 'L'], ['XL', 'XL']], s.textSize, t('set.size'))}</div>
      ${sw('calm', t('set.calm'), t('set.calm.sub'), s.calm)}
      <h2 class="word">${t('set.sound')}</h2>
      ${sw('sound', t('set.sounds'), t('set.sounds.sub'), s.sound)}${sw('haptics', t('set.haptics'), t('set.haptics.sub'), s.haptics)}
      </div><div>
      <h2 class="word">${t('set.places')}</h2>
      ${sw('show.money', t('nav.money'), null, !s.hidden.money)}${sw('show.rhythms', t('seg.rhythms'), null, !s.hidden.rhythms)}${sw('show.back', t('seg.back'), null, !s.hidden.back)}${sw('hideAmounts', t('money.hide'), null, s.hideAmounts)}
      <h2 class="word">${t('set.backup')}</h2>
      <p class="note-line">${t('set.backup.say')}</p>
      <div class="btns"><button class="tbtn" data-act="backupSave"><u>${t('set.backup.save')}</u></button><label class="tbtn" style="cursor:pointer"><u>${t('set.backup.open')}</u><input type="file" accept=".json,application/json" class="sr" data-onchange="backupOpen"></label></div>
      <p class="meta" style="white-space:normal">${s.lastBackup ? t('set.backup.last', { day: SL.dayWords(s.lastBackup).toLowerCase() }) : t('set.backup.never')}</p>
      <h2 class="word">${t('set.examples')}</h2>
      <div class="btns">${hasEx ? h`<button class="tbtn" data-act="exClear"><u>${t('set.ex.clear')}</u></button>` : h`<button class="tbtn" data-act="exLoad"><u>${t('set.ex.load')}</u></button>`}</div>
      <h2 class="word">${t('set.more')}</h2>
      <div class="menu"><button data-act="go" data-to="settings/how">${t('how.title')}</button><button data-act="go" data-to="settings/limits">${t('lim.title')}</button><button data-act="go" data-to="settings/keys" class="not-phone">${t('keys.title')}</button><button data-act="go" data-to="settings/about">${t('about.title')}</button>${SL._installEvt ? h`<button data-act="install">${t('set.install')}</button>` : ''}<button data-act="eraseAll">${t('set.erase')}</button></div>
      </div></div>`;
  };
  SL.acts.setSwitch = function (b) {
    var k = b.dataset.k, s = SL.doc.settings;
    if (k.indexOf('show.') === 0) { var p = k.slice(5); s.hidden[p] = !s.hidden[p]; } else s[k] = !s[k];
    SL.save(); SL.render(); var n = $('[data-k="' + k + '"]'); if (n) n.focus();
  };
  SL.acts.setTime = function (el) { if (/^\d\d:\d\d/.test(el.value)) { SL.doc.settings[el.dataset.k] = el.value.slice(0, 5); SL.save(); SL.render(); } };
  SL.acts.setTimeStep = function (b) { var k = b.dataset.k; SL.doc.settings[k] = SL.toHM(SL.hm(SL.doc.settings[k]) + (+b.dataset.d)); SL.save(); SL.render(); };
  SL.acts.setName = function (el) { SL.doc.settings.name = el.value.trim(); SL.save(); SL.skyText(); };
  SL.acts.setCur = function (el) { SL.doc.settings.currency = el.value.trim() || '$'; SL.save(); };
  SL.acts.setWeek = function (b) { SL.doc.settings.weekStart = +b.dataset.v; SL.save(); SL.render(); };
  SL.acts.setAppearance = function (b) { SL.doc.settings.appearance = b.dataset.v; SL.save(); SL.render(); };
  SL.acts.setSize = function (b) { SL.doc.settings.textSize = b.dataset.v; SL.save(); SL.setSkyH(); SL.render(); };
  SL.acts.install = function () { var e = SL._installEvt; if (e) { e.prompt(); SL._installEvt = null; SL.render(); } };
  SL.acts.exClear = function () {
    SL.withUndo(t('toast.ex.cleared'), function () { SL.clearExamples(); });
  };
  SL.clearExamples = function () {
    var d = SL.doc, nx = function (x) { return !x.ex; };
    d.things = d.things.filter(nx); d.rhythms = d.rhythms.filter(nx); d.notes = d.notes.filter(nx);
    ['ins', 'bills', 'pots', 'spent'].forEach(function (n) { d.money[n] = d.money[n].filter(nx); });
    Object.keys(d.days).forEach(function (k) { if (d.days[k].ex) delete d.days[k]; else if (d.days[k].stars) d.days[k].stars = d.days[k].stars.filter(nx); });
  };
  SL.acts.exLoad = function () { SL.withUndo(t('toast.ex.loaded'), function () { SL.sample(SL.doc, { history: 6 }); }); };
  SL.acts.eraseAll = function () {
    SL.menu(t('set.erase.ask'), [{ label: t('set.erase.no') }, { label: t('set.erase.backup'), fn: function () { SL.acts.backupSave(); } }, { label: t('set.erase.yes'), fn: function () { var keep = SL.doc.settings; SL.doc = SL.blank(); SL.doc.settings.firstRun = true; SL.save(); SL.flush().then(function () { location.hash = ''; location.reload(); }); } }]);
  };

  /* ---------- backup ---------- */
  SL.acts.backupSave = function () {
    var name = 'still-light-backup-' + SL.key(SL.now()) + '.json';
    var data = JSON.stringify({ app: 'still-light', v: 1, saved: SL.now().toISOString(), doc: SL.doc });
    var done = function () { SL.doc.settings.lastBackup = SL.today(); SL.save(); SL.render(); SL.toast(t('toast.backup', { name: name })); };
    var dl = function () {
      var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data], { type: 'application/json' })); a.download = name; document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 2000); done();
    };
    /* iPhone and iPad: the share sheet is the way to Files. Everywhere else, and whenever sharing fails, a plain download. */
    try {
      var ua = navigator.userAgent, apple = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
      var file = new File([data], name, { type: 'application/json' });
      if (apple && navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
        navigator.share({ files: [file], title: name }).then(done, function (e) { if (!e || e.name !== 'AbortError') dl(); });
        return;
      }
    } catch (e) { }
    dl();
  };
  SL.acts.backupOpen = function (input) {
    var f = input.files && input.files[0]; if (!f) return;
    var rd = new FileReader();
    rd.onerror = function () { SL.toast(t('backup.bad')); };
    rd.onload = function () {
      var o = null; try { o = JSON.parse(rd.result); } catch (e) { }
      input.value = '';
      if (!o || o.app !== 'still-light' || !o.doc || typeof o.doc !== 'object' || !o.doc.settings) { SL.toast(t('backup.bad')); return; }
      var nd = SL.normalize(JSON.parse(JSON.stringify(o.doc))), nights = Object.keys(nd.days).length;
      SL.menu(t('backup.ask', { things: nd.things.length, nights: nights, day: o.saved ? SL.monthDayShort(SL.key(new Date(o.saved))) : '?' }), [
        { label: t('backup.no') },
        { label: t('backup.yes'), fn: function () { var snap = JSON.stringify(SL.doc); nd.settings.firstRun = false; nd.settings.focusRun = null; SL.doc = nd; SL.carry(); SL.save(); SL.render(); SL.snapToast(t('backup.done'), snap); } }
      ]);
    };
    rd.readAsText(f);
  };

  /* ---------- how it works: small drawings ---------- */
  function howSvg(i) {
    var a = '<svg viewBox="0 0 84 56" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round">';
    var arc = '<path d="M6 46A36 34 0 0 1 78 46" opacity=".45"/><path d="M2 46H82" opacity=".35" stroke-width="1"/>';
    var sun = function (x, y) { return '<circle cx="' + x + '" cy="' + y + '" r="6" fill="var(--sun)" stroke="none"/>'; };
    if (i === 0) return a + arc + sun(60, 19) + '<circle cx="22" cy="20" r="2.5" fill="currentColor" stroke="none"/><circle cx="42" cy="12" r="2.5" fill="currentColor" stroke="none"/></svg>';
    if (i === 1) return a + arc + sun(30, 15) + '<path d="M44 12h18m-5-5 5 5-5 5" opacity=".7"/></svg>';
    if (i === 2) return a + '<path d="M2 46H82" opacity=".35" stroke-width="1"/><g fill="currentColor" stroke="none"><circle cx="16" cy="14" r="1.6"/><circle cx="34" cy="26" r="2.2"/><circle cx="50" cy="10" r="1.4"/><circle cx="66" cy="22" r="1.8"/><circle cx="58" cy="34" r="1.2"/><circle cx="24" cy="34" r="1.3"/></g></svg>';
    if (i === 3) return a + arc + '<g fill="currentColor" stroke="none" opacity=".28"><ellipse cx="34" cy="22" rx="26" ry="9"/><ellipse cx="54" cy="30" rx="22" ry="8"/></g></svg>';
    if (i === 4) return a + '<circle cx="18" cy="28" r="10"/><circle cx="42" cy="28" r="10"/><path d="M42 18a10 10 0 0 1 0 20a5 10 0 0 0 0-20z" fill="currentColor" stroke="none"/><circle cx="66" cy="28" r="10" fill="currentColor"/></svg>';
    return a + '<path d="M4 46H80" opacity=".35" stroke-width="1"/><path d="M6 12h14v8h16v9h14v8h20" /><circle cx="36" cy="20" r="5" fill="var(--sun)" stroke="none"/></svg>';
  }

  /* =========================== FIRST RUN =========================== */
  var W = null;
  SL.welcome = {
    open: function (step) {
      W = { step: step || 1, el: document.createElement('div'), p: -0.1, said: false };
      W.el.className = 'welcome live'; W.el.setAttribute('role', 'dialog'); W.el.setAttribute('aria-label', t('w.label'));
      document.body.appendChild(W.el);
      W.el.innerHTML = '<div class="grain"></div><svg class="warc"></svg><div class="wsun"></div><div class="wbody"></div>';
      wGeom(); window.addEventListener('resize', wGeom);
      var real = SL.pNow(), target = real >= 0.04 && real <= 0.94 ? real : 0.16; W.target = target;
      if (SL.calm() || step) { wPaint(target); W.shown = 2; wBody(); return; }
      wPaint(-0.1); W.shown = 0; wBody();
      var t0 = performance.now();
      (function fr(now) {
        if (!W) return;
        var u = Math.min(1, (now - t0) / 2400), e = 1 - Math.pow(1 - u, 3.2);
        wPaint(-0.1 + (target + 0.1) * e);
        if (now - t0 > 2600 && W.shown < 1) { W.shown = 1; wBody(); }
        if (now - t0 > 4000 && W.shown < 2) { W.shown = 2; wBody(); return; }
        requestAnimationFrame(fr);
      })(t0);
    }
  };
  function wGeom() {
    if (!W) return;
    var w = W.el.clientWidth, hh = W.el.clientHeight, wb = $('.wbody', W.el), bt = wb && wb.firstElementChild ? wb.firstElementChild.getBoundingClientRect().top : hh, hy = Math.round(Math.max(150, Math.min(hh * 0.5, bt - 44))), rx = Math.min(w / 2 - 24, 300), ry = Math.max(60, Math.min(rx * 0.9, hy - 80));
    W.g = { cx: w / 2, hy: hy, rx: rx, ry: ry, w: w };
    wPaint(W.p);
  }
  function wPaint(p) {
    W.p = p; var s = SL.sky.at(p, {}), g = W.g; SL.sky.paint(W.el, s);
    var q = SL.clamp(p, 0, 1), x = g.cx - g.rx * Math.cos(Math.PI * q), y = g.hy - g.ry * Math.sin(Math.PI * q);
    var sun = $('.wsun', W.el); sun.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0)'; sun.style.opacity = p < -0.02 ? 0 : p < 0.02 ? (p + 0.02) / 0.04 : 1;
    var st = SL.doc.settings;
    $('.warc', W.el).innerHTML = h`<line class="hz" x1="${g.cx - g.rx - 16}" y1="${g.hy}" x2="${g.cx + g.rx + 16}" y2="${g.hy}"/><path class="a-line" d="M${g.cx - g.rx} ${g.hy}A${g.rx} ${g.ry} 0 0 1 ${g.cx + g.rx} ${g.hy}"/>${W.step === 2 ? h`<text x="${g.cx - g.rx}" y="${g.hy + 22}" text-anchor="start" style="font:600 13px Manrope,sans-serif;fill:var(--ink-low)">${SL.fmtTime(st.start)}</text><text x="${g.cx + g.rx}" y="${g.hy + 22}" text-anchor="end" style="font:600 13px Manrope,sans-serif;fill:var(--ink-low)">${SL.fmtTime(st.doneBy)}</text>` : ''}`.s;
  }
  function wTime(key, label) {
    return h`<p class="wq" id="w-${key}">${label}</p><div class="wtime"><button data-act="wStep" data-k="${key}" data-d="-15" aria-label="${t('set.earlier')}">−</button>${SL.timeField({ value: SL.doc.settings[key], act: 'wTimeSet', k: key, labelledby: 'w-' + key, step: 900 })}<button data-act="wStep" data-k="${key}" data-d="15" aria-label="${t('set.later')}">+</button></div>`;
  }
  function wBody() {
    var b = $('.wbody', W.el), s = W.step, out;
    if (s === 1) out = h`${W.shown >= 1 ? h`<p class="wq it">${t('tagline')}</p>` : ''}<div style="min-height:4.5rem;padding-top:1.25rem">${W.shown >= 2 ? h`<button class="fbtn" data-act="wNext" autofocus>${t('w.begin')}</button>` : ''}</div>`;
    else if (s === 2) out = h`${wTime('start', t('w.start'))}${wTime('doneBy', t('w.doneby'))}<p class="wsmall">${t('w.day.sub')}</p><button class="fbtn" data-act="wNext">${t('w.day.ok')}</button>`;
    else if (s === 3) out = h`<p class="wq">${t('w.name')}</p><input class="uline" type="text" id="w-name" maxlength="40" autocomplete="given-name" aria-label="${t('w.name')}" data-onkeydown="wEnter" autofocus value="${SL.doc.settings.name}"><div class="btns"><button class="fbtn" data-act="wNext">${t('w.next')}</button><button class="tbtn" data-act="wNext" data-skip="1"><u>${t('w.skip')}</u></button></div>`;
    else if (s === 4 && !W.put) out = h`<p class="wq">${t('w.one')}</p><input class="uline" type="text" id="w-one" maxlength="300" aria-label="${t('w.one')}" placeholder="${t('w.one.ph')}" data-onkeydown="wEnter" autofocus autocomplete="off"><div class="btns"><button class="fbtn" data-act="wPut">${t('w.put')}</button><button class="tbtn" data-act="wPut" data-skip="1"><u>${t('w.skip')}</u></button></div>`;
    else out = h`<p class="wq">${t('w.idea')}</p><p class="wsmall">${t('w.idea.sub')}</p><div class="btns"><button class="fbtn" data-act="wDone" autofocus>${t('w.clear')}</button><button class="tbtn" data-act="wDone" data-ex="1"><u>${t('w.example')}</u></button></div>`;
    b.innerHTML = out.s;
    var f = $('[autofocus]', b); if (f && !SL.still) setTimeout(function () { try { f.focus(); } catch (e) { } }, 50);
    if (s === 1 && W.shown >= 1 && !W.said) { W.said = true; SL.say(t('tagline')); }
    wGeom();
  }
  SL.acts.wNext = function (b) {
    if (W.step === 3) { var n = $('#w-name'); SL.doc.settings.name = b && b.dataset && b.dataset.skip ? '' : (n ? n.value.trim() : ''); }
    W.step++; SL.save(); wPaint(W.p); wBody();
  };
  SL.acts.wEnter = function (el, e) { if (e.key !== 'Enter') return; e.preventDefault(); if (W.step === 3) SL.acts.wNext(); else SL.acts.wPut(); };
  SL.acts.wStep = function (b) { var k = b.dataset.k; SL.doc.settings[k] = SL.toHM(SL.hm(SL.doc.settings[k]) + (+b.dataset.d)); SL.save(); wPaint(W.p); wBody(); var n = $('[data-k="' + k + '"][data-d="' + b.dataset.d + '"]', W.el); if (n) n.focus(); };
  SL.acts.wTimeSet = function (el) { if (/^\d\d:\d\d/.test(el.value)) { SL.doc.settings[el.dataset.k] = el.value.slice(0, 5); SL.save(); wPaint(W.p); wBody(); } };
  SL.acts.wPut = function (b) {
    var i = $('#w-one'), txt = i ? i.value.trim() : '';
    if (txt && !(b && b.dataset && b.dataset.skip)) {
      var items = SL.parse(txt, { day: SL.today() }), fr = i.getBoundingClientRect(), g = W.g, res = SL.applyCapture(items, { silent: true });
      if (res) res.made.forEach(function (m, j) {
        var to = m.th && m.th.at && m.th.day === SL.today() ? (function () { var q = SL.clamp(SL.pOf(m.th.at), 0, 1); return { x: g.cx - g.rx * Math.cos(Math.PI * q), y: g.hy - g.ry * Math.sin(Math.PI * q) }; })() : { x: g.cx, y: g.hy + 30 };
        SL.spark({ x: fr.left + 30, y: fr.top + 10 }, to, { delay: j * 60, ms: 760, lift: 40 });
      });
    }
    W.put = true; wBody();
  };
  SL.acts.wDone = function (b) {
    var s = SL.doc.settings; s.firstRun = false; s.created = s.created || SL.now().toISOString(); s.lastOpen = SL.today();
    if (b.dataset.ex) SL.sample(SL.doc, { history: 6 });
    SL.save(); window.removeEventListener('resize', wGeom);
    var el = W.el; W = null; el.classList.add('out'); el.style.transition = 'opacity .5s'; el.style.opacity = 0; setTimeout(function () { el.remove(); }, SL.calm() ? 0 : 520);
    SL.state.coach = true; setTimeout(function () { SL.state.coach = false; if (SL.skyText) SL.skyText(); }, 8000);
    SL.go('today', true); SL.render();
    try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) { }
  };

  /* =========================== INSTALL CARD (iPhone, iPad) =========================== */
  SL.isIOSBrowser = function () {
    if (SL.q('ios') === '1') return true;
    var ua = navigator.userAgent, ios = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    var standalone = navigator.standalone === true || (window.matchMedia && matchMedia('(display-mode: standalone)').matches);
    return ios && !standalone;
  };
  SL.installCard = function (next) {
    var el = document.createElement('div'); el.className = 'install'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', t('ins.title'));
    var share = '<svg viewBox="0 0 16 18" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-label="Share"><path d="M8 11V1.5M4.8 4.2 8 1l3.2 3.2M4 7.5H2.5v9h11v-9H12"/></svg>';
    el.innerHTML = h`<div class="inner"><svg class="halfsun" viewBox="0 0 72 40" aria-hidden="true"><path d="M12 36a24 24 0 0 1 48 0z" fill="#F7934E"/><path d="M0 36h72" stroke="#F1ECE0" stroke-width="1.5"/></svg>
      <h1>${t('ins.title')}</h1><p>${t('ins.say')}</p>
      <ol><li><span>${t('ins.1a')} ${SL.raw(share)} ${t('ins.1b')}</span></li><li><span>${t('ins.2')}</span></li><li><span>${t('ins.3')}</span></li></ol>
      <button class="tbtn" data-act="insSkip"><u>${t('ins.skip')}</u></button></div>`.s;
    document.body.appendChild(el);
    SL.acts.insSkip = function () { try { sessionStorage.setItem('sl.ins', '1'); } catch (e) { } el.remove(); next(); };
  };
})();
