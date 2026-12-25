/* Still Light · money: free to spend, the month's light, bills, pots, spent. */
(function () {
  'use strict';
  var SL = window.SL, h = SL.h, t = SL.t, $ = SL.$;

  function dueWords(b) {
    if (b.repeat === 'week') return t('bill.weekly', { day: SL.DN[+b.day || 0] });
    if (b.repeat === 'year') return t('bill.yearly', { day: b.date ? SL.MN[+b.date.slice(0, 2) - 1].slice(0, 3) + ' ' + (+b.date.slice(3, 5)) : '' });
    if (b.repeat === 'once') return t('bill.once', { day: b.date ? SL.monthDayShort(b.date) : '' });
    return t('bill.monthly', { day: SL.ord(+b.day || 1) });
  }
  SL.views.money = function () {
    var M = SL.doc.money, r = SL.monthMoney(), s = SL.doc.settings, st = SL.state, mName = SL.MN[r.m];
    var nextFirst = t('money.until', { day: SL.ord(1) });
    var hero;
    if (!r.hasIn) hero = h`<div class="mhero"><p class="say" style="margin-top:0">${t('money.noin')}</p><p class="foot"><button class="tbtn" data-act="moneyEdit" data-kind="ins" data-id=""><u>${t('money.addin')}</u></button></p></div>`;
    else if (r.free < 0) hero = h`<div class="mhero"><div class="fig">${t('money.under', { amount: SL.money(-r.free, { round: true }) })}</div><p class="say">${t('money.tight')}</p></div>`;
    else hero = h`<div class="mhero"><div class="fig" aria-label="${t('money.free.aria', { amount: SL.money(r.free, { round: true }) })}">${SL.money(Math.floor(r.free), { round: true })}</div><p class="say">${t('money.free', { until: nextFirst, perday: SL.money(Math.round(r.perDay), { round: true }) })}</p></div>`;
    var receipt = st.receipt ? h`<div class="receipt" id="receipt">
        ${M.ins.map(function (x) { return h`<button class="rl" style="width:100%" data-act="moneyEdit" data-kind="ins" data-id="${x.id}"><span>${x.name} <span class="meta">· ${t('money.onday', { day: SL.ord(+x.day || 1) })}</span></span><span>${SL.money(+x.amount)}</span></button>`; })}
        <div class="rl"><button class="tbtn quiet" data-act="moneyEdit" data-kind="ins" data-id=""><u>${t('money.addin')}</u></button><span></span></div>
        <div class="rl"><span>${t('rc.in')}</span><span>${SL.money(r.ins)}</span></div>
        <div class="rl"><span>${t('rc.bills')}</span><span>${SL.money(-r.bills)}</span></div>
        <div class="rl"><span>${t('rc.pots')}</span><span>${SL.money(-r.pots)}</span></div>
        <div class="rl"><span>${t('rc.spent')}</span><span>${SL.money(-r.spent)}</span></div>
        <div class="rl sum"><span>${t('rc.free')}</span><span>${SL.money(r.free)}</span></div>
        <p class="note-line">${t('money.estimate')}</p></div>` : '';
    var bills = h`<h2 class="word" id="m-bills">${t('money.bills')}<span class="count">${r.leftN ? t('money.bills.left', { n: SL.plural(r.leftN, 'bill', 'bills'), amount: SL.money(r.left) }) : (r.billRows.length ? t('money.bills.done') : '')}</span></h2>
      ${r.billRows.length ? h`<div class="rows">${r.billRows.map(function (x) { var b = x.bill; return h`<div class="row ${x.paid ? 'done' : ''}"><button class="rbody" data-act="moneyEdit" data-kind="bills" data-id="${b.id}"><span class="ttl"><span>${b.name}</span></span><span class="sub">${x.paid ? t('bill.paidon', { day: SL.monthDayShort(x.paid) }) : dueWords(b)}</span></button><span class="amt">${SL.money(+b.amount)}</span><button class="tbtn" data-act="billPaid" data-id="${b.id}" data-due="${x.due}" style="margin-left:.75rem" aria-label="${t(x.paid ? 'bill.unpay.aria' : 'bill.pay.aria', { name: b.name })}"><u>${x.paid ? t('bill.unpay') : t('bill.pay')}</u></button></div>`; })}</div>` : h`<p class="empty">${t('money.bills.empty')}</p>`}
      ${M.bills.length > r.billRows.length ? h`<p class="note-line">${t('money.bills.other', { n: M.bills.length - new Set(r.billRows.map(function (x) { return x.bill.id; })).size })}</p>` : ''}
      <p class="foot"><button class="tbtn" data-act="moneyEdit" data-kind="bills" data-id=""><u>${t('money.addbill')}</u></button></p>`;
    var pots = h`<h2 class="word" id="m-pots">${t('money.pots')}<span class="count">${r.pots ? t('money.pots.sum', { amount: SL.money(r.pots) }) : ''}</span></h2>
      ${M.pots.length ? h`<div class="rows">${M.pots.map(function (p) { var pc = p.goal ? SL.clamp((+p.saved || 0) / p.goal, 0, 1) : 0; return h`<div class="row"><button class="rbody" data-act="moneyEdit" data-kind="pots" data-id="${p.id}"><span class="ttl"><span>${p.name}</span></span>${p.goal ? h`<span class="sub">${t('pot.of', { saved: SL.money(+p.saved || 0), goal: SL.money(+p.goal) })}</span><span class="pline"><i style="width:${Math.round(pc * 100)}%"></i></span>` : ''}</button><span class="amt">${SL.money(+p.monthly || 0)}</span></div>`; })}</div>` : h`<p class="note-line">${t('money.pots.empty')}</p>`}
      <p class="foot"><button class="tbtn" data-act="moneyEdit" data-kind="pots" data-id=""><u>${t('money.addpot')}</u></button></p>`;
    var byDay = {}, days = [];
    M.spent.slice().sort(function (a, b) { return a.day < b.day ? 1 : a.day > b.day ? -1 : 0; }).forEach(function (x) { if (!byDay[x.day]) { byDay[x.day] = []; days.push(x.day); } byDay[x.day].push(x); });
    var spent = h`<h2 class="word" id="m-spent">${t('money.spent')}<span class="count">${r.spent ? t('money.spent.sum', { amount: SL.money(r.spent), month: mName }) : ''}</span></h2>
      <div class="add"><input type="text" data-fk="spend" data-onkeydown="spendKey" placeholder="${t('money.spend.ph')}" aria-label="${t('money.spend.aria')}" autocomplete="off" maxlength="120" inputmode="text"></div>
      ${days.slice(0, 40).map(function (k) { return h`<p class="daywords">${SL.dayWords(k)}</p><div class="rows">${byDay[k].map(function (x) { return h`<div class="row" style="min-height:2.75rem"><button class="rbody" style="min-height:2.75rem;padding:.5rem 0" data-act="moneyEdit" data-kind="spent" data-id="${x.id}"><span class="ttl" style="font-weight:500"><span>${x.what || t('money.something')}${x.tag ? ' #' + x.tag : ''}</span></span></button><span class="amt">${SL.money(+x.amount)}</span></div>`; })}</div>`; })}
      ${!days.length ? h`<p class="note-line">${t('money.spent.empty')}</p>` : ''}`;
    return h`<div class="title-row"><h1 class="title">${t('nav.money')}</h1><button class="tbtn quiet" data-act="hideAmounts" aria-pressed="${s.hideAmounts}"><u>${t(s.hideAmounts ? 'money.show' : 'money.hide')}</u></button></div>
      <div class="seg"><button data-act="moneyJump" data-to="m-top" aria-current="true">${t('money.freeword')}</button><button data-act="moneyJump" data-to="m-bills">${t('money.bills')}</button><button data-act="moneyJump" data-to="m-pots">${t('money.pots')}</button><button data-act="moneyJump" data-to="m-spent">${t('money.spent')}</button></div>
      <div class="two even"><div id="m-top">${hero}
        ${r.hasIn ? h`<div id="mchart-wrap"></div><p class="mlab" id="mlab">${t('money.chart.cap', { month: mName })}</p>` : ''}
        <p class="foot"><button class="tbtn quiet" data-act="receipt" aria-expanded="${!!st.receipt}"><u>${t('money.how')}</u></button></p>${receipt}</div>
      <div>${bills}${pots}${spent}</div></div>`;
  };
  SL.acts.receipt = function () { SL.state.receipt = !SL.state.receipt; SL.render(); };
  SL.acts.hideAmounts = function () { SL.doc.settings.hideAmounts = !SL.doc.settings.hideAmounts; SL.save(); SL.render(); };
  SL.acts.moneyJump = function (b) { var el = document.getElementById(b.dataset.to); if (el) { var y = el.getBoundingClientRect().top + window.scrollY - 90; window.scrollTo({ top: Math.max(0, y), behavior: SL.calm() ? 'auto' : 'smooth' }); } };
  SL.acts.spendKey = function (el, e) {
    if (e.key !== 'Enter' || !el.value.trim()) return; e.preventDefault();
    var v = el.value.trim(), m = /(\d[\d.,]*\d|\d)/.exec(v);
    if (!m) { SL.toast(t('money.spend.need')); return; }
    var tag = (/#([a-z][\w-]*)/i.exec(v) || [])[1] || null;
    var what = v.replace(m[0], ' ').replace(/#[a-z][\w-]*/i, ' ').replace(/[$€£]/g, '').replace(/^\s*(spent|paid|bought)\b/i, '').replace(/^\s*(on|for)\b/i, '').replace(/\s+/g, ' ').trim();
    el.value = '';
    SL.withUndo(t('toast.spent', { amount: SL.money(SL.readNum(m[1]), { show: true }) }), function () { SL.doc.money.spent.push({ id: SL.uid(), amount: SL.readNum(m[1]), what: what ? what.charAt(0).toUpperCase() + what.slice(1) : '', tag: tag, day: SL.today(), ex: false }); });
  };

  /* ---------- the month's light ---------- */
  SL.after.money = function () {
    var wrap = $('#mchart-wrap'); if (!wrap) return;
    var r = SL.monthMoney(), W = wrap.clientWidth, H = 150, padL = 2, padR = 2, top = 14, base = H - 22;
    var M = SL.doc.money, pre = r.y + '-' + SL.pad(r.m + 1), bal = [], v = r.ins - r.pots, d, spendBy = {}, billBy = {};
    M.spent.forEach(function (x) { if (x.day && x.day.slice(0, 7) === pre) spendBy[+x.day.slice(8)] = (spendBy[+x.day.slice(8)] || 0) + (+x.amount || 0); });
    r.billRows.forEach(function (x) { (billBy[x.dom] = billBy[x.dom] || []).push(x); });
    for (d = 1; d <= r.last; d++) { (billBy[d] || []).forEach(function (x) { v -= +x.bill.amount || 0; }); if (d <= r.today) v -= spendBy[d] || 0; bal[d] = v; }
    var start = r.ins - r.pots, max = Math.max(start, 1), min = Math.min(0, bal[r.last]);
    function X(day) { return padL + (day - 1) / (r.last - 1) * (W - padL - padR); }
    function Y(val) { return top + (max - val) / (max - min || 1) * (base - top); }
    var past = 'M' + X(1).toFixed(1) + ' ' + Y(start).toFixed(1), fut = '', area;
    for (d = 1; d <= r.today; d++) { past += 'V' + Y(bal[d]).toFixed(1); if (d < r.today) past += 'H' + X(d + 1).toFixed(1); }
    area = past + 'V' + Y(Math.min(0, min) === 0 ? 0 : min).toFixed(1) + 'H' + X(1).toFixed(1) + 'Z';
    if (r.today < r.last) { fut = 'M' + X(r.today).toFixed(1) + ' ' + Y(bal[r.today]).toFixed(1); for (d = r.today + 1; d <= r.last; d++) fut += 'H' + X(d).toFixed(1) + 'V' + Y(bal[d]).toFixed(1); }
    var hide = SL.doc.settings.hideAmounts, sq = [], nextLab = '';
    r.billRows.forEach(function (x) { sq.push(h`<rect class="sq ${x.paid ? '' : 'open'}" x="${(X(x.dom) - 3).toFixed(1)}" y="${(Y(0) - 3).toFixed(1)}" width="6" height="6"/>`); });
    var nx = r.billRows.filter(function (x) { return !x.paid && x.dom >= r.today; })[0];
    if (nx) { var lx = X(nx.dom), anchor = lx > W - 70 ? 'end' : lx < 50 ? 'start' : 'middle'; nextLab = h`<text x="${lx.toFixed(1)}" y="${(Y(0) + 18).toFixed(1)}" text-anchor="${anchor}">${nx.bill.name} · ${SL.ord(nx.dom)}</text>`; }
    wrap.innerHTML = h`<svg class="mchart" id="mchart" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${t('money.chart.aria')}">
      <defs><linearGradient id="mlight" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--sun)" stop-opacity=".34"/><stop offset="1" stop-color="var(--sun)" stop-opacity="0"/></linearGradient></defs>
      ${hide ? '' : h`<path d="${area}" fill="url(#mlight)"/>`}
      <line class="base" x1="0" y1="${Y(0).toFixed(1)}" x2="${W}" y2="${Y(0).toFixed(1)}"/>
      ${hide ? '' : h`<path class="ln" d="${past}"/>${fut ? h`<path class="ln fut" d="${fut}"/>` : ''}`}
      ${sq}${nextLab}
      <line class="cur" id="mcur" x1="0" x2="0" y1="${top - 6}" y2="${Y(0).toFixed(1)}" style="display:none"/>
      ${hide ? '' : h`<circle cx="${X(r.today).toFixed(1)}" cy="${Y(bal[r.today]).toFixed(1)}" r="12" fill="var(--sun)" opacity=".22"/><circle cx="${X(r.today).toFixed(1)}" cy="${Y(bal[r.today]).toFixed(1)}" r="5.5" fill="var(--sun)"/>`}</svg>`.s;
    var svg = $('#mchart'), lab = $('#mlab'), cur = $('#mcur');
    function show(e) {
      var rc = svg.getBoundingClientRect(), day = SL.clamp(Math.round((e.clientX - rc.left - padL) / (W - padL - padR) * (r.last - 1)) + 1, 1, r.last);
      cur.style.display = ''; cur.setAttribute('x1', X(day)); cur.setAttribute('x2', X(day));
      var names = (billBy[day] || []).map(function (x) { return x.bill.name; });
      lab.textContent = SL.MN[r.m].slice(0, 3) + ' ' + day + (names.length ? ' · ' + t('money.after', { name: names.join(', ') }) : '') + ' · ' + SL.money(bal[day]) + (day > r.today ? ' ' + t('money.ifnothing') : '');
    }
    svg.addEventListener('pointermove', show); svg.addEventListener('pointerdown', show);
    svg.addEventListener('pointerleave', function () { cur.style.display = 'none'; lab.textContent = t('money.chart.cap', { month: SL.MN[r.m] }); });
    if (SL.q('mcur')) { var rc = svg.getBoundingClientRect(); show({ clientX: rc.left + X(+SL.q('mcur')) }); }
  };

  /* ---------- one small editor for money rows ---------- */
  var me = null;
  function meRow() { return me && SL.doc.money[me.kind].filter(function (x) { return x.id === me.id; })[0]; }
  SL.acts.moneyEdit = function (b) {
    var kind = b.dataset.kind, id = b.dataset.id, fresh = !id, today = SL.today();
    if (fresh) {
      var o = kind === 'ins' ? { id: SL.uid(), name: '', amount: 0, day: 1, ex: false } : kind === 'bills' ? { id: SL.uid(), name: '', amount: 0, repeat: 'month', day: SL.parseKey(today).getDate(), date: null, paid: {}, ex: false } : kind === 'pots' ? { id: SL.uid(), name: '', monthly: 0, goal: null, saved: 0, ex: false } : { id: SL.uid(), amount: 0, what: '', tag: null, day: today, ex: false };
      SL.doc.money[kind].push(o); id = o.id;
    }
    me = { kind: kind, id: id };
    function num(key, label, val) { return h`<div class="field"><label for="me-${key}">${label}</label><div class="ctl"><input id="me-${key}" class="uline num" type="text" inputmode="decimal" data-fk="me-${key}" data-oninput="meNum" data-k="${key}" value="${val || ''}" placeholder="0" maxlength="12"></div></div>`; }
    SL.layer.open({
      label: t('me.' + kind),
      render: function () {
        var x = meRow(); if (!x) return h``;
        var nameKey = kind === 'spent' ? 'what' : 'name', out = [];
        out.push(h`<div class="layer-top"><h2 class="layer-title">${t('me.' + kind)}</h2><button class="tbtn" data-act="layerClose"><u>${t('done')}</u></button></div>
          <input class="bigtitle" type="text" data-fk="me-name" data-oninput="meText" data-k="${nameKey}" data-onkeydown="edTitleKey" value="${x[nameKey] || ''}" placeholder="${t('me.' + kind + '.ph')}" aria-label="${t('me.name')}" maxlength="80" ${fresh ? SL.raw('autofocus') : ''}>`);
        if (kind === 'pots') { out.push(num('monthly', t('me.monthly'), x.monthly)); out.push(num('goal', t('me.goal'), x.goal)); out.push(num('saved', t('me.saved'), x.saved)); }
        else out.push(num('amount', t('me.amount'), x.amount));
        if (kind === 'ins') out.push(num('day', t('me.dom'), x.day));
        if (kind === 'bills') {
          out.push(h`<div class="field"><span class="lab">${t('ed.repeats')}</span><div class="ctl"><div class="words" role="group" aria-label="${t('ed.repeats')}">${[['month', t('rep.month')], ['week', t('rep.week')], ['year', t('rep.year')], ['once', t('rep.once')]].map(function (o2) { return h`<button data-act="meRepeat" data-v="${o2[0]}" aria-pressed="${x.repeat === o2[0]}">${o2[1]}</button>`; })}</div></div></div>`);
          if (x.repeat === 'month') out.push(num('day', t('me.dom'), x.day));
          else if (x.repeat === 'week') out.push(h`<div class="field"><span class="lab">${t('me.dow')}</span><div class="ctl"><div class="words" role="group" aria-label="${t('me.dow')}">${[1, 2, 3, 4, 5, 6, 0].map(function (d) { return h`<button data-act="meDow" data-v="${d}" aria-pressed="${+x.day === d}" aria-label="${SL.DN[d]}">${SL.DN[d].slice(0, 2)}</button>`; })}</div></div></div>`);
          else out.push(h`<div class="field"><label for="me-date">${t('me.date')}</label><div class="ctl"><input id="me-date" type="date" data-fk="me-date" data-onchange="meDate" value="${x.repeat === 'year' ? (x.date ? SL.today().slice(0, 4) + '-' + x.date : '') : (x.date || '')}"></div></div>`);
        }
        if (kind === 'spent') out.push(h`<div class="field"><label for="me-sd">${t('me.day')}</label><div class="ctl"><input id="me-sd" type="date" data-fk="me-sd" data-onchange="meSpentDay" value="${x.day}" max="${SL.today()}"></div></div>`);
        out.push(h`<div class="cap-foot"><span></span><button class="tbtn quiet" data-act="meGo"><u>${t('to.letgo')}</u></button></div>`);
        return h`${out}`;
      },
      onClose: function () {
        var x = meRow();
        if (x) { var nm = (x.name || x.what || '').trim(), amt = +(x.amount || x.monthly || 0); if (!nm && !amt) SL.doc.money[me.kind] = SL.doc.money[me.kind].filter(function (y) { return y !== x; }); else if (!nm && me.kind !== 'spent') x.name = t('me.' + me.kind); }
        me = null; SL.save();
      }
    });
  };
  SL.acts.meText = function (el) { var x = meRow(); if (x) { x[el.dataset.k] = el.value; SL.save(); } };
  SL.acts.meNum = function (el) {
    var x = meRow(); if (!x) return; var k = el.dataset.k, v = SL.readNum(el.value);
    if (k === 'day') x.day = SL.clamp(Math.round(v) || 1, 1, 31); else if (k === 'goal') x.goal = v > 0 ? v : null; else x[k] = v >= 0 ? v : 0;
    SL.save();
  };
  SL.acts.meRepeat = function (b) { var x = meRow(), today = SL.today(); x.repeat = b.dataset.v; if (x.repeat === 'week') x.day = SL.parseKey(today).getDay(); if (x.repeat === 'month') x.day = SL.clamp(+x.day || 1, 1, 31); if (x.repeat === 'year') x.date = today.slice(5); if (x.repeat === 'once') x.date = today; SL.save(); SL.layer.refresh(); };
  SL.acts.meDow = function (b) { meRow().day = +b.dataset.v; SL.save(); SL.layer.refresh(); };
  SL.acts.meDate = function (el) { var x = meRow(); if (!/^\d{4}-\d\d-\d\d$/.test(el.value)) return; x.date = x.repeat === 'year' ? el.value.slice(5) : el.value; SL.save(); };
  SL.acts.meSpentDay = function (el) { var x = meRow(); if (/^\d{4}-\d\d-\d\d$/.test(el.value) && el.value <= SL.today()) { x.day = el.value; SL.save(); } };
  SL.acts.meGo = function () { var x = meRow(), k = me.kind, snap = JSON.stringify(SL.doc); SL.doc.money[k] = SL.doc.money[k].filter(function (y) { return y !== x; }); me = null; SL.layer.close(); SL.save(); SL.render(); SL.snapToast(t('toast.gone'), snap); };
})();
