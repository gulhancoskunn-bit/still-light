/* Still Light · core: clock, dates, store, selectors. Loaded after strings.js. */
(function () {
  'use strict';
  var SL = window.SL = window.SL || {};
  var qs = new URLSearchParams(location.search);
  SL.VERSION = '1.0.3';
  SL.q = function (k) { return qs.get(k); };
  SL.demo = qs.get('demo') === '1';
  SL.frozen = !!qs.get('now');
  SL.still = SL.frozen || qs.get('still') === '1';

  /* ---------- strings ---------- */
  SL.t = function (k, v) {
    if (v && v.n === 1 && SL.S[k + '1']) k += '1';
    var s = SL.S[k];
    if (s == null) { if (window.console) console.warn('missing string', k); s = k; }
    if (v) s = s.replace(/\{(\w+)\}/g, function (m, n) { return v[n] != null ? v[n] : ''; });
    /* one light, not 1 lights */
    if (v) s = s.replace(/(^|[^\d.,])1 (light|night|thing|hour|day)s\b/g, '$11 $2');
    return s;
  };

  /* ---------- html safety: every interpolation is escaped unless wrapped in SL.raw ---------- */
  var ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  SL.esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ESC[c]; }); };
  function Raw(s) { this.s = s; }
  SL.raw = function (s) { return new Raw(s == null ? '' : String(s)); };
  SL.h = function (parts) {
    var out = parts[0];
    for (var i = 1; i < arguments.length; i++) {
      var v = arguments[i];
      if (Array.isArray(v)) v = new Raw(v.map(function (x) { return x instanceof Raw ? x.s : SL.esc(x); }).join(''));
      out += (v instanceof Raw ? v.s : (v === false || v == null ? '' : SL.esc(v))) + parts[i];
    }
    return new Raw(out);
  };

  /* ---------- clock ---------- */
  var frozenAt = null, offset = 0;
  if (qs.get('now')) { var fz = new Date(qs.get('now')); if (!isNaN(fz)) frozenAt = fz.getTime(); }
  else if (SL.demo) offset = new Date(2027, 0, 12, 18, 50, 0).getTime() - Date.now();
  SL.now = function () { return new Date(frozenAt != null ? frozenAt : Date.now() + offset); };
  SL.nowMs = function () { return frozenAt != null ? frozenAt : Date.now() + offset; };

  /* ---------- dates ---------- */
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  SL.pad = pad;
  SL.key = function (d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
  SL.parseKey = function (k) { var a = k.split('-'); return new Date(+a[0], +a[1] - 1, +a[2]); };
  SL.addDays = function (k, n) { var d = SL.parseKey(k); d.setDate(d.getDate() + n); return SL.key(d); };
  SL.diffDays = function (a, b) { return Math.round((SL.parseKey(b) - SL.parseKey(a)) / 864e5); };
  SL.hm = function (s) { if (!s) return null; var a = String(s).split(':'); return (+a[0]) * 60 + (+a[1] || 0); };
  SL.toHM = function (m) { m = ((Math.round(m) % 1440) + 1440) % 1440; return pad(Math.floor(m / 60)) + ':' + pad(m % 60); };
  SL.fmtTime = function (m) {
    if (typeof m === 'string') m = SL.hm(m);
    m = ((Math.round(m) % 1440) + 1440) % 1440;
    var h = Math.floor(m / 60), mi = m % 60, ap = h < 12 ? 'am' : 'pm';
    h = h % 12; if (h === 0) h = 12;
    return h + ':' + pad(mi) + ' ' + ap;
  };
  SL.fmtDur = function (min) {
    min = Math.max(0, Math.round(min));
    if (min < 60) return min + ' min';
    var h = Math.floor(min / 60), m = min % 60;
    return m ? h + ' h ' + m + ' m' : h + ' h';
  };
  SL.fmtHours = function (min) {
    var h = Math.round(min / 6) / 10;
    return (h === 1 ? '1 hour' : (h % 1 ? h.toFixed(1) : h) + ' hours');
  };
  var DN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var MN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  SL.DN = DN; SL.MN = MN;
  SL.dayName = function (k) { return DN[SL.parseKey(k).getDay()]; };
  SL.dayShort = function (k) { return DN[SL.parseKey(k).getDay()].slice(0, 3); };
  SL.monthDay = function (k) { var d = SL.parseKey(k); return MN[d.getMonth()] + ' ' + d.getDate(); };
  SL.monthDayShort = function (k) { var d = SL.parseKey(k); return MN[d.getMonth()].slice(0, 3) + ' ' + d.getDate(); };
  SL.ord = function (n) { var s = ['th', 'st', 'nd', 'rd'], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); };
  SL.lastDom = function (y, m) { return new Date(y, m + 1, 0).getDate(); };
  /* a day in words, relative to the app day */
  SL.dayWords = function (k) {
    var t = SL.today(), n = SL.diffDays(t, k);
    if (n === 0) return SL.t('today'); if (n === 1) return SL.t('tomorrow'); if (n === -1) return SL.t('yesterday');
    if (n > 1 && n < 7) return SL.dayName(k);
    if (n < -1 && n > -7) return SL.dayName(k);
    return SL.monthDayShort(k);
  };
  /* inside a sentence: today, tomorrow and yesterday go lower case; weekday and month names keep their capital */
  SL.dayWordsIn = function (k) { return Math.abs(SL.diffDays(SL.today(), k)) < 2 ? SL.dayWords(k).toLowerCase() : SL.dayWords(k); };
  SL.agoWords = function (iso) {
    var k = SL.key(new Date(iso)), n = SL.diffDays(k, SL.key(SL.now()));
    if (n <= 0) return SL.t('today').toLowerCase(); if (n === 1) return SL.t('yesterday').toLowerCase();
    if (n < 7) return 'on ' + SL.dayName(k);
    return 'in ' + MN[new Date(iso).getMonth()];
  };

  /* ---------- the user's day ---------- */
  SL.startMin = function () { var m = SL.hm(SL.doc.settings.start); return m == null ? 420 : m; };
  SL.spanMin = function () {
    var d = SL.hm(SL.doc.settings.doneBy); if (d == null) d = 1260;
    var s = (d - SL.startMin() + 1440) % 1440; return s < 60 ? 840 : s;
  };
  SL.rollMin = function () { return SL.startMin() - 180; };            /* may be negative */
  SL.today = function () { return SL.key(new Date(SL.nowMs() - SL.rollMin() * 60000)); };
  SL.dayStart = function (k) { var d = SL.parseKey(k); return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, SL.startMin(), 0, 0); };
  SL.minsSinceStart = function () { return (SL.nowMs() - SL.dayStart(SL.today()).getTime()) / 60000; };
  SL.pNow = function () { return SL.minsSinceStart() / SL.spanMin(); };
  /* minutes from start for a clock time inside an app day (−180 .. 1259) */
  SL.offOf = function (at) { var m = typeof at === 'string' ? SL.hm(at) : at; var r = SL.rollMin(); return (((m - r) % 1440) + 1440) % 1440 - 180; };
  SL.pOf = function (at) { return SL.offOf(at) / SL.spanMin(); };
  SL.clockOfP = function (p) { return (((SL.startMin() + p * SL.spanMin()) % 1440) + 1440) % 1440; };
  /* A calendar date and a clock time, to the app day that holds it, and back. Before the rollover belongs to the day before. */
  SL.appDayFor = function (calKey, at) { var m = SL.hm(at), r = SL.rollMin(); if (m == null) return calKey; if (r >= 0) return m < r ? SL.addDays(calKey, -1) : calKey; return m >= 1440 + r ? SL.addDays(calKey, 1) : calKey; };
  SL.calDayOf = function (appKey, at) { var m = SL.hm(at), r = SL.rollMin(); if (m == null) return appKey; if (r >= 0) return m < r ? SL.addDays(appKey, 1) : appKey; return m >= 1440 + r ? SL.addDays(appKey, -1) : appKey; };
  /* One reader for every amount: "1,250" is a thousand, "12,50" and "4,99" are decimals, "1.250,50" too. */
  SL.readNum = function (x) {
    x = String(x == null ? '' : x).replace(/[^\d.,]/g, ''); if (!/\d/.test(x)) return null;
    var m = /^(.*)[,](\d{1,2})$/.exec(x);
    if (m) return parseFloat(m[1].replace(/[.,]/g, '') + '.' + m[2]);
    m = /^(.*)\.(\d{1,2})$/.exec(x);
    if (m) return parseFloat(m[1].replace(/[.,]/g, '') + '.' + m[2]);
    if (/^\d{1,3}(\.\d{3})+$/.test(x) || /,/.test(x)) return parseFloat(x.replace(/[.,]/g, ''));
    return parseFloat(x);
  };
  SL.uid = function () { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); };

  /* ---------- store ---------- */
  var KEY = 'stilllight.v1', DB = 'still-light', idb = null;
  SL.storeMode = 'idb';
  function openDB() {
    return new Promise(function (res, rej) {
      var done = false, to = setTimeout(function () { if (!done) { done = true; rej(new Error('timeout')); } }, 4000);
      function fin(ok, v) { if (done) { if (ok && v && v.close) try { v.close(); } catch (e) { } return; } done = true; clearTimeout(to); (ok ? res : rej)(v); }
      try {
        var r = indexedDB.open(DB, 1);
        r.onupgradeneeded = function () { r.result.createObjectStore('kv'); };
        r.onsuccess = function () { var db = r.result; db.onversionchange = function () { try { db.close(); } catch (e) { } if (idb === db) idb = null; }; db.onclose = function () { if (idb === db) idb = null; }; fin(true, db); };
        r.onerror = function () { fin(false, r.error); };
        r.onblocked = function () { fin(false, new Error('blocked')); };
      } catch (e) { fin(false, e); }
    });
  }
  function idbGet() {
    return new Promise(function (res, rej) {
      try {
        var tx = idb.transaction('kv', 'readonly'), g = tx.objectStore('kv').get(KEY);
        g.onsuccess = function () { res(g.result || null); }; g.onerror = function () { rej(g.error); }; tx.onabort = function () { rej(tx.error); };
      } catch (e) { rej(e); }
    });
  }
  function idbPut(v) {
    return new Promise(function (res, rej) {
      try {
        var tx = idb.transaction('kv', 'readwrite'); tx.objectStore('kv').put(v, KEY);
        tx.oncomplete = function () { res(); }; tx.onerror = function () { rej(tx.error); }; tx.onabort = function () { rej(tx.error); };
      } catch (e) { rej(e); }
    });
  }
  function lsGet() { try { var s = localStorage.getItem(KEY); return s ? JSON.parse(s) : null; } catch (e) { return null; } }
  function lsPut(v) { localStorage.setItem(KEY, JSON.stringify(v)); }
  function lsOK() { try { localStorage.setItem(KEY + '.probe', '1'); localStorage.removeItem(KEY + '.probe'); return true; } catch (e) { return false; } }
  function mark() { try { localStorage.setItem(KEY + '.has', '1'); } catch (e) { } }
  function marked() { try { return localStorage.getItem(KEY + '.has') === '1'; } catch (e) { return false; } }
  function newer(a, b) { if (!a) return b; if (!b) return a; return (+b.rev || 0) > (+a.rev || 0) ? b : a; }
  /* The planner lives in IndexedDB, with a second copy in localStorage. On opening, the newer of the two wins. */
  SL.store = {
    openFailed: false,
    load: function () {
      SL.store.openFailed = false;
      if (SL.q('nostore') === '1') { SL.storeMode = 'memory'; return Promise.resolve(null); }
      var ls = lsOK();
      return openDB().then(function (db) { idb = db; return idbGet(); }).then(function (v) {
        SL.storeMode = 'idb'; return newer(v, lsGet());
      }, function () {
        if (idb) { try { idb.close(); } catch (e) { } } idb = null;
        SL.storeMode = ls ? 'ls' : 'memory';
        var c = lsGet();
        /* the planner was saved here before, and now it cannot be opened: say so, never start over */
        if (!c && marked()) SL.store.openFailed = true;
        return c;
      });
    },
    write: function (doc) {
      if (SL.storeMode === 'memory') return Promise.resolve(false);
      var mirror = false; try { lsPut(doc); mirror = true; } catch (e) { }
      function fall() { idb = null; if (mirror) { SL.storeMode = 'ls'; mark(); return true; } SL.storeMode = 'memory'; return false; }
      if (SL.storeMode === 'idb') {
        var put = function () { return (idb ? Promise.resolve(idb) : openDB().then(function (db) { idb = db; return db; })).then(function () { return idbPut(doc); }); };
        return put().then(function () { mark(); return true; }, function () {
          /* the connection can drop (Safari does this): open it again and try once more */
          if (idb) { try { idb.close(); } catch (e) { } } idb = null;
          return put().then(function () { mark(); return true; }, fall);
        });
      }
      if (mirror) { mark(); return Promise.resolve(true); }
      SL.storeMode = 'memory'; return Promise.resolve(false);
    }
  };
  var saveTimer = null, chan = null;
  try { chan = new BroadcastChannel('still-light'); } catch (e) { chan = null; }
  SL.tabId = SL.uid();
  SL.flush = function () {
    if (saveTimer) { clearTimeout(saveTimer); saveTimer = null; } else return Promise.resolve();
    if (SL.demo) return Promise.resolve();
    SL.doc.rev = (SL.doc.rev || 0) + 1;
    return SL.store.write(SL.doc).then(function (ok) {
      if (!ok && !SL._warned) { SL._warned = true; if (SL.toast) SL.toast(SL.t('store.fail')); }
      if (ok && chan) chan.postMessage({ from: SL.tabId, rev: SL.doc.rev });
    });
  };
  SL.save = function () {
    if (saveTimer) clearTimeout(saveTimer);
    if (SL._onSave) SL._onSave();
    saveTimer = setTimeout(function () { SL.flush(); }, 250);
  };
  if (chan) chan.onmessage = function (e) {
    if (!e.data || e.data.from === SL.tabId || SL.demo) return;
    /* another tab saved: take its copy, unless the user is typing here */
    if (saveTimer) return;
    SL.store.load().then(function (d) {
      if (!d) return; SL.doc = SL.normalize(d);
      var a = document.activeElement;
      if (a && /INPUT|TEXTAREA/.test(a.tagName)) { SL._stale = true; return; }
      if (SL.render) SL.render();
    });
  };
  document.addEventListener('visibilitychange', function () { if (document.hidden) { saveTimer = saveTimer || 1; SL.flush(); } });
  window.addEventListener('pagehide', function () { saveTimer = saveTimer || 1; SL.flush(); });

  SL.blank = function () {
    return {
      v: 1, rev: 0,
      settings: {
        name: '', start: '07:00', doneBy: '21:00', weekStart: 1, appearance: 'follow', textSize: 'M',
        calm: false, sound: true, haptics: true, currency: '$', currencyAfter: false, hideAmounts: false,
        hidden: { money: false, rhythms: false, back: false }, lastOpen: null, lastBackup: null, backupAsked: null,
        firstRun: true, hints: {}, learnt: {}, focusLen: 25, focusRun: null, created: null
      },
      things: [],
      lists: [{ id: 'todo', name: 'To do', order: 0, collapsed: false }, { id: 'groceries', name: 'Groceries', order: 1, collapsed: false }, { id: 'someday', name: 'Someday', order: 2, collapsed: false }],
      rhythms: [], days: {}, notes: [],
      money: { ins: [], bills: [], pots: [], spent: [] }
    };
  };
  /* Make any planner safe to draw: a damaged backup, a half-written copy, an older shape. Never throws. */
  SL.normalize = function (d) {
    var b = SL.blank(), k;
    function obj(x) { return !!x && typeof x === 'object' && !Array.isArray(x); }
    function str(x, def) { return typeof x === 'string' ? x : x == null ? (def || '') : String(x); }
    function num(x) { x = typeof x === 'string' ? parseFloat(x) : x; return typeof x === 'number' && isFinite(x) ? x : 0; }
    function dayKey(x) { return typeof x === 'string' && /^\d{4}-\d\d-\d\d$/.test(x) && !isNaN(SL.parseKey(x)) ? x : null; }
    function hm(x) { return typeof x === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(x) ? x : null; }
    function rows(a) { return (Array.isArray(a) ? a : []).filter(obj).map(function (x) { x.id = str(x.id) || SL.uid(); return x; }); }
    if (!obj(d)) return b;
    d.v = 1; d.rev = +d.rev || 0;
    var s = d.settings = obj(d.settings) ? d.settings : {};
    for (k in b.settings) if (s[k] === undefined || s[k] === null && b.settings[k] !== null) s[k] = b.settings[k];
    if (!obj(s.hidden)) s.hidden = {}; for (k in b.settings.hidden) s.hidden[k] = !!s.hidden[k];
    if (!obj(s.hints)) s.hints = {}; if (!obj(s.learnt)) s.learnt = {};
    s.start = hm(s.start) || '07:00'; s.doneBy = hm(s.doneBy) || '21:00';
    s.name = str(s.name); s.currency = str(s.currency, '$') || '$'; s.weekStart = s.weekStart === 0 ? 0 : 1;
    if (['S', 'M', 'L', 'XL'].indexOf(s.textSize) < 0) s.textSize = 'M';
    if (['follow', 'light', 'dark'].indexOf(s.appearance) < 0) s.appearance = 'follow';
    s.focusLen = num(s.focusLen) || 25; if (!obj(s.focusRun)) s.focusRun = null;
    s.lastOpen = dayKey(s.lastOpen); s.lastBackup = dayKey(s.lastBackup); s.backupAsked = dayKey(s.backupAsked);
    if (s.created != null && isNaN(new Date(s.created))) s.created = null;
    d.things = rows(d.things).filter(function (t) { return typeof t.title === 'string'; });
    d.things.forEach(function (t) {
      t.day = dayKey(t.day); t.at = hm(t.at); t.note = str(t.note); t.created = str(t.created) || SL.now().toISOString();
      if (t.day0 != null) t.day0 = dayKey(t.day0); if (t.of != null) t.of = str(t.of);
      if (t.repeat) { if (!obj(t.repeat) || ['day', 'weekdays', 'week', 'month', 'year'].indexOf(t.repeat.every) < 0) t.repeat = null; else { t.repeat.anchor = dayKey(t.repeat.anchor) || t.day || SL.key(SL.now()); if (!t.day) t.day = t.repeat.anchor; } }
      if (!t.day && !t.list && !t.done) t.loose = true;
      t.list = t.list == null ? null : str(t.list); t.mins = t.mins == null ? null : num(t.mins) || null; t.focus = num(t.focus);
    });
    d.lists = rows(d.lists).filter(function (l) { return typeof l.name === 'string'; }); if (!d.lists.length) d.lists = b.lists;
    d.rhythms = rows(d.rhythms); d.rhythms.forEach(function (r) { r.name = str(r.name); r.part = str(r.part, 'any') || 'any'; r.days = Array.isArray(r.days) ? r.days.filter(function (n) { return typeof n === 'number'; }) : [0, 1, 2, 3, 4, 5, 6]; r.created = str(r.created) || SL.now().toISOString(); });
    d.notes = rows(d.notes); d.notes.forEach(function (n) { n.title = str(n.title); n.body = str(n.body); n.created = str(n.created) || SL.now().toISOString(); n.edited = str(n.edited) || n.created; });
    var days = {}; if (obj(d.days)) for (k in d.days) {
      var x = d.days[k]; if (!obj(x) || !dayKey(k)) continue;
      x.rhythms = obj(x.rhythms) ? x.rhythms : {}; x.note = str(x.note); x.focus = num(x.focus); x.overcast = !!x.overcast;
      x.feel = ['bright', 'fair', 'hazy', 'heavy'].indexOf(x.feel) >= 0 ? x.feel : null;
      x.stars = (Array.isArray(x.stars) ? x.stars : []).filter(obj).map(function (st) { st.id = str(st.id) || SL.uid(); st.title = str(st.title); return st; });
      if (x.one != null) x.one = str(x.one);
      days[k] = x;
    }
    d.days = days;
    var m = d.money = obj(d.money) ? d.money : {};
    ['ins', 'bills', 'pots', 'spent'].forEach(function (n) { m[n] = rows(m[n]); });
    m.ins.forEach(function (x) { x.name = str(x.name); x.amount = num(x.amount); });
    m.bills.forEach(function (x) {
      x.name = str(x.name); x.amount = num(x.amount); if (!obj(x.paid)) x.paid = {};
      if (['week', 'month', 'year', 'once'].indexOf(x.repeat) < 0) x.repeat = 'month';
      if (x.repeat === 'year' && !/^\d\d-\d\d$/.test(x.date || '')) { x.repeat = 'month'; x.date = null; }
      if (x.repeat === 'once' && !dayKey(x.date)) { x.repeat = 'month'; x.date = null; }
      x.day = num(x.day) || (x.repeat === 'week' ? 0 : 1);
    });
    m.pots.forEach(function (x) { x.name = str(x.name); x.monthly = num(x.monthly); x.saved = num(x.saved); x.goal = x.goal == null ? null : num(x.goal) || null; });
    m.spent.forEach(function (x) { x.amount = num(x.amount); x.what = str(x.what); x.day = dayKey(x.day) || SL.key(SL.now()); x.tag = x.tag == null ? null : str(x.tag); });
    return d;
  };
  SL.day = function (k) {
    var d = SL.doc.days[k];
    if (!d) d = SL.doc.days[k] = { rhythms: {}, overcast: false, feel: null, note: '', focus: 0, stars: [] };
    if (!d.rhythms) d.rhythms = {}; if (!d.stars) d.stars = [];
    return d;
  };
  SL.dayPeek = function (k) { return SL.doc.days[k] || { rhythms: {}, overcast: false, feel: null, note: '', focus: 0, stars: [] }; };

  /* ---------- things ---------- */
  SL.newThing = function (o) {
    var t = {
      id: SL.uid(), title: '', note: '', day: null, at: null, mins: null, size: null, matters: false, list: null,
      loose: false, hint: null, from: null, repeat: null, done: null, focus: 0, created: SL.now().toISOString(), ex: false
    };
    for (var k in o) t[k] = o[k];
    return t;
  };
  function repeatHits(t, k) {
    var r = t.repeat; if (!r || !r.anchor || k <= r.anchor) return false;
    var d = SL.parseKey(k), a = SL.parseKey(r.anchor);
    if (r.every === 'day') return true;
    if (r.every === 'weekdays') return d.getDay() >= 1 && d.getDay() <= 5;
    if (r.every === 'week') return d.getDay() === a.getDay();
    if (r.every === 'month') return d.getDate() === Math.min(a.getDate(), SL.lastDom(d.getFullYear(), d.getMonth()));
    if (r.every === 'year') return d.getMonth() === a.getMonth() && d.getDate() === Math.min(a.getDate(), SL.lastDom(d.getFullYear(), d.getMonth()));
    return false;
  }
  SL.seriesOn = function (baseId, k) { var b = SL.thing(baseId); return !!(b && !b.virtual && b.repeat && (repeatHits(b, k) || (b.day === k && !b.seriesOnly))); };
  function virtual(base, k) {
    var v = {}; for (var x in base) v[x] = base[x];
    v.id = base.id + '@' + k; v.of = base.id; v.day = k; v.done = null; v.focus = 0; v.repeat = null; v.virtual = true; v.from = null;
    return v;
  }
  /* everything that belongs to an app day, repeats included (virtual until touched) */
  SL.thingsOn = function (k) {
    var out = [], have = {}, T = SL.doc.things, i;
    for (i = 0; i < T.length; i++) if (T[i].of && T[i].day0 === k) have[T[i].of] = 1;
    for (i = 0; i < T.length; i++) {
      var t = T[i];
      if (t.gone) continue;
      if (t.day === k && !t.loose && !t.seriesOnly) out.push(t);
      if (t.repeat && !have[t.id] && repeatHits(t, k)) out.push(virtual(t, k));
    }
    out.sort(function (a, b) {
      var x = a.at ? SL.offOf(a.at) : 1e6, y = b.at ? SL.offOf(b.at) : 1e6;
      return x - y || (a.created < b.created ? -1 : 1);
    });
    return out;
  };
  SL.thing = function (id) {
    var T = SL.doc.things, i;
    for (i = 0; i < T.length; i++) if (T[i].id === id) return T[i];
    var at = id.indexOf('@');
    if (at > 0) { var b = SL.thing(id.slice(0, at)); if (b) return virtual(b, id.slice(at + 1)); }
    return null;
  };
  /* make a virtual repeat instance real so it can be changed */
  SL.realize = function (t) {
    if (!t || !t.virtual) return t;
    var r = {}; for (var x in t) r[x] = t[x];
    delete r.virtual; r.day0 = t.day; r.created = SL.now().toISOString();
    SL.doc.things.push(r); return r;
  };
  /* One day of a repeat, lifted out of its series, so it can be moved or let go without touching the others.
     On the first day the thing and the series are the same row: split them, and keep the series running. */
  SL.single = function (t) {
    t = SL.realize(t);
    if (!t || !t.repeat || t.seriesOnly) return t;
    var r = {}; for (var x in t) r[x] = t[x];
    r.id = SL.uid(); r.of = t.id; r.day0 = t.day; r.repeat = null;
    SL.doc.things.push(r);
    if (t.done) { var dk = t.doneDay; if (dk && SL.doc.days[dk]) (SL.doc.days[dk].stars || []).forEach(function (s) { if (s.id === t.id) s.id = r.id; }); t.done = null; t.doneDay = null; }
    t.seriesOnly = true; t.focus = 0;
    return r;
  };
  /* the whole series: let it go, rest it in Keep, or start it a day later */
  SL.moveSeries = function (t, to) {
    var base = t.of ? SL.thing(t.of) : t; if (!base || base.virtual || !base.repeat) return false;
    if (to === 'go') { SL.removeThing(base); return true; }
    if (to === 'keep') {
      SL.doc.things = SL.doc.things.filter(function (x) { return !(x.of === base.id && !x.done && !x.gone && x !== base); });
      base.repeat = null;
      if (base.done) return true;
      base.seriesOnly = false; base.from = base.day; base.day = null; base.at = null; base.loose = true; base.list = null; return true;
    }
    if (to === 'tomorrow') { var k = SL.addDays(SL.today(), 1); base.day = k; base.repeat.anchor = k; base.loose = false; return true; }
    return false;
  };
  SL.repeatOf = function (t) { if (t.repeat) return t.repeat.every; if (t.of) { var b = SL.thing(t.of); return b && b.repeat ? b.repeat.every : null; } return null; };
  SL.setRepeat = function (t, every) {
    var base = t.of ? SL.thing(t.of) : t; if (!base || base.virtual) return;
    base.repeat = every ? { every: every, anchor: base.day || t.day || SL.today() } : null;
    if (!every && base.seriesOnly) { base.seriesOnly = false; base.gone = true; }
    if (every && !base.day) base.day = base.repeat.anchor;
  };
  SL.removeThing = function (t) {
    if (t.virtual) { t = SL.realize(t); t.gone = true; return; }
    if (t.of) { t.gone = true; return; }
    SL.doc.things = SL.doc.things.filter(function (x) { return x !== t && x.of !== t.id; });
  };
  /* tick or untick. Returns the real thing. */
  SL.tick = function (t, on) {
    t = SL.realize(t);
    var k = SL.today(), d = SL.day(k);
    if (on === undefined) on = !t.done;
    if (on) {
      t.done = SL.now().toISOString(); t.doneDay = k;
      d.stars = d.stars.filter(function (s) { return s.id !== t.id; });
      d.stars.push({ id: t.id, title: t.title, size: t.size || 'm', focus: t.focus || 0 });
    } else {
      var dk = t.doneDay || k; t.done = null; t.doneDay = null;
      if (SL.doc.days[dk]) SL.doc.days[dk].stars = (SL.doc.days[dk].stars || []).filter(function (s) { return s.id !== t.id; });
    }
    return t;
  };
  SL.looseThings = function () { return SL.doc.things.filter(function (t) { return t.loose && !t.done && !t.gone; }).sort(function (a, b) { return a.created < b.created ? 1 : -1; }); };
  SL.listThings = function (id) { return SL.doc.things.filter(function (t) { return t.list === id && !t.loose && !t.gone && !t.cleared && !t.seriesOnly; }); };
  /* things from earlier days that did not happen rest in Keep › Loose. No counter. */
  SL.carry = function () {
    var k = SL.today(), n = 0;
    SL.doc.things.forEach(function (t) {
      if (t.day && t.day < k && !t.done && !t.loose && !t.gone && !t.repeat) {
        if (t.of) { t.gone = true; return; }
        t.from = t.day; t.day = null; t.at = null; t.loose = true; t.hint = null; n++;
      }
    });
    return n;
  };

  /* ---------- rhythms ---------- */
  SL.rhythmsOn = function (k) {
    var wd = SL.parseKey(k).getDay();
    return SL.doc.rhythms.filter(function (r) { return !r.days || r.days.indexOf(wd) >= 0; });
  };
  SL.moon = function (r, k) {
    k = k || SL.today(); var n = 0;
    for (var i = 0; i < 28; i++) { var d = SL.doc.days[SL.addDays(k, -i)]; if (d && d.rhythms && d.rhythms[r.id]) n++; }
    return n;
  };

  /* ---------- money ---------- */
  SL.money = function (amount, opts) {
    var s = SL.doc.settings;
    if (s.hideAmounts && !(opts && opts.show)) return '• • •';
    var neg = amount < 0, a = Math.abs(amount);
    var whole = Math.abs(a - Math.round(a)) < 0.005 || (opts && opts.round);
    var str = (whole ? Math.round(a) : a.toFixed(2)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    str = s.currencyAfter ? str + ' ' + s.currency : s.currency + str;
    return (neg ? '−' : '') + str;
  };
  /* due dates of a bill inside a month */
  SL.billDates = function (b, y, m) {
    var last = SL.lastDom(y, m), out = [], d;
    if (b.repeat === 'week') { for (d = 1; d <= last; d++) if (new Date(y, m, d).getDay() === (+b.day || 0)) out.push(d); }
    else if (b.repeat === 'year') { if (b.date && +b.date.slice(0, 2) - 1 === m) out.push(Math.min(+b.date.slice(3, 5), last)); }
    else if (b.repeat === 'once') { if (b.date && +b.date.slice(0, 4) === y && +b.date.slice(5, 7) - 1 === m) out.push(+b.date.slice(8, 10)); }
    else out.push(Math.min(Math.max(1, +b.day || 1), last));
    return out.map(function (x) { return y + '-' + pad(m + 1) + '-' + pad(x); });
  };
  SL.billsOn = function (k) {
    var d = SL.parseKey(k), out = [];
    SL.doc.money.bills.forEach(function (b) { if (SL.billDates(b, d.getFullYear(), d.getMonth()).indexOf(k) >= 0) out.push(b); });
    return out;
  };
  SL.monthMoney = function (k) {
    k = k || SL.today();
    var d = SL.parseKey(k), y = d.getFullYear(), m = d.getMonth(), last = SL.lastDom(y, m), M = SL.doc.money, pre = y + '-' + pad(m + 1);
    var r = { y: y, m: m, last: last, today: d.getDate(), ins: 0, bills: 0, pots: 0, spent: 0, billRows: [], left: 0, leftN: 0 };
    M.ins.forEach(function (x) { r.ins += +x.amount || 0; });
    M.bills.forEach(function (b) {
      SL.billDates(b, y, m).forEach(function (dk) {
        var paid = b.paid && b.paid[dk];
        r.bills += +b.amount || 0; r.billRows.push({ bill: b, due: dk, dom: +dk.slice(8), paid: paid || null });
        if (!paid) { r.left += +b.amount || 0; r.leftN++; }
      });
    });
    r.billRows.sort(function (a, b) { return a.dom - b.dom; });
    M.pots.forEach(function (x) { r.pots += +x.monthly || 0; });
    M.spent.forEach(function (x) { if (x.day && x.day.slice(0, 7) === pre) r.spent += +x.amount || 0; });
    r.free = r.ins - r.bills - r.pots - r.spent;
    r.daysLeft = last - r.today + 1;
    r.perDay = r.free / Math.max(1, r.daysLeft);
    r.hasIn = M.ins.length > 0;
    return r;
  };

  /* ---------- small helpers ---------- */
  SL.hash = function (s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0); };
  SL.rand = function (seed) { var a = seed >>> 0; return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  SL.clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  SL.plural = function (n, one, many) { return n + ' ' + (n === 1 ? one : many); };
  SL.calm = function () { return SL.still || (SL.doc && SL.doc.settings.calm) || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); };
})();
