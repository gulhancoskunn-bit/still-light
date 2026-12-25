/* Still Light · capture parser. Rule based, offline, English. Nothing is ever rejected. */
(function () {
  'use strict';
  var SL = window.SL;
  var WD = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
  var WD3 = { sun: 0, mon: 1, tue: 2, tues: 2, wed: 3, weds: 3, thu: 4, thur: 4, thurs: 4, fri: 5, sat: 6 };
  var MO = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
  var VERBS = /^(call|email|text|ask|reply|send|book|pay|renew|cancel|schedule|message|ring|phone|return|order|check)\b/i;
  var lexG = null, lexB = null;
  function lex() { if (!lexG) { lexG = {}; lexB = {}; SL.LEX.grocery.forEach(function (w) { lexG[w] = 1; }); SL.LEX.bill.forEach(function (w) { lexB[w] = 1; }); } }
  function words(s) { return s.toLowerCase().replace(/[^a-z0-9' ]+/g, ' ').split(/\s+/).filter(Boolean); }
  function allGrocery(s) {
    var w = words(s).filter(function (x) { return !/^(and|a|an|of|some|the|more|\d+|x\d+|\d+x|oz|lb|lbs|kg|g|l|ml|pack|packs|box|bag|bottle|bottles|dozen|bunch)$/.test(x); });
    if (!w.length) return false;
    return w.every(function (x) { return lexG[x] || lexG[x.replace(/s$/, '')] || lexG[x.replace(/es$/, '')]; });
  }
  function nextDow(k, dow, allowToday) { for (var i = allowToday ? 0 : 1; i <= 7; i++) { var d = SL.addDays(k, i); if (SL.parseKey(d).getDay() === dow) return d; } return k; }
  function nextDom(k, dom) {
    var d = SL.parseKey(k), y = d.getFullYear(), m = d.getMonth();
    if (dom < d.getDate()) { m++; if (m > 11) { m = 0; y++; } }
    return y + '-' + SL.pad(m + 1) + '-' + SL.pad(Math.min(dom, SL.lastDom(y, m)));
  }
  function nextMD(k, mo, day) {
    var d = SL.parseKey(k), y = d.getFullYear(), c = y + '-' + SL.pad(mo + 1) + '-' + SL.pad(Math.min(day, SL.lastDom(y, mo)));
    if (c < k) { y++; c = y + '-' + SL.pad(mo + 1) + '-' + SL.pad(Math.min(day, SL.lastDom(y, mo))); }
    return c;
  }
  function clean(s) {
    s = s.replace(/\s+/g, ' ').replace(/^[\s,.;:\-]+|[\s,;:\-]+$/g, '').trim();
    s = s.replace(/^to\s+/i, '');
    var prev;
    do { prev = s; s = s.replace(/\s+(on|at|by|for|in|every|the)$/i, '').replace(/^(on|at|by)\s+/i, '').trim(); } while (s !== prev);
    s = s.replace(/\s+([,.])/g, '$1').replace(/[,.]$/, '').trim();
    return s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
  }

  function parseOne(raw, ctx) {
    lex();
    var today = SL.today(), s = ' ' + raw.trim() + ' ', it = { raw: raw.trim(), kind: 'loose', title: '', day: null, at: null, mins: null, repeat: null, matters: false, amount: null, billDay: null, list: null, hint: null, tag: null, hasDate: false };
    function take(re, fn) { var m = re.exec(s); if (!m) return false; var keep = fn(m); if (keep === false) return false; s = s.slice(0, m.index) + ' ' + s.slice(m.index + m[0].length); return true; }
    var lower0 = raw.trim().toLowerCase();
    var isNote = /^(note|idea|remember)\s*:/i.test(raw.trim()) || raw.trim().length > 140;
    if (isNote && !ctx.day && !ctx.list) {
      var body = raw.trim().replace(/^(note|idea|remember)\s*:\s*/i, '');
      it.kind = 'note'; it.body = body; it.title = clean(body.split(/\s+/).slice(0, 6).join(' ')); return it;
    }
    if (ctx.list) { it.kind = 'list'; it.list = ctx.list; it.title = clean(raw.replace(/^(buy|get|pick up)\s+/i, '')); if (/!\s*$/.test(raw)) { it.matters = true; it.title = clean(it.title.replace(/!+$/, '')); } return it; }
    /* marks */
    take(/!+\s*$/, function () { it.matters = true; });
    take(/\s#([a-z][\w-]*)/i, function (m) { it.tag = m[1].toLowerCase(); });
    /* repeat (before dates, so "every monday" is not just a date) */
    take(/\b(every\s?day|daily|each day)\b/i, function () { it.repeat = 'day'; });
    take(/\b(every weekday|weekdays|on weekdays)\b/i, function () { it.repeat = 'weekdays'; });
    take(/\bevery\s+(sunday|monday|tuesday|wednesday|thursday|friday|saturday|sun|mon|tues?|weds?|thu(?:rs?)?|fri|sat)s?\b/i, function (m) { var w = m[1].toLowerCase(), d = WD.indexOf(w); if (d < 0) d = WD3[w]; it.repeat = 'week'; it.day = nextDow(today, d, true); it.hasDate = true; });
    take(/\b(every week|weekly)\b/i, function () { it.repeat = 'week'; });
    take(/\b(every month|monthly)\b/i, function () { it.repeat = 'month'; });
    take(/\b(every year|yearly|annually)\b/i, function () { it.repeat = 'year'; });
    /* "in 2 hours", "in 20 min": a time from now */
    take(/\bin\s+(\d+(?:\.\d+)?|an?|half an)\s*(minutes?|mins?|hours?|hrs?)\b/i, function (m) {
      var n = /^half/i.test(m[1]) ? 0.5 : /^an?$/i.test(m[1]) ? 1 : +m[1], mins = Math.round(n * (/^h/i.test(m[2]) ? 60 : 1)), d = new Date(SL.nowMs() + mins * 60000);
      d.setMinutes(Math.round(d.getMinutes() / 5) * 5, 0, 0);
      it.at = SL.pad(d.getHours()) + ':' + SL.pad(d.getMinutes()); it.day = SL.key(new Date(d.getTime() - SL.rollMin() * 60000)); it.hasDate = true; it.relTime = true;
    });
    /* duration */
    take(/\bfor\s+(\d+(?:\.\d+)?)\s*(minutes?|mins?|m|hours?|hrs?|h)\b/i, function (m) { it.mins = Math.round(+m[1] * (/^h/i.test(m[2]) ? 60 : 1)); });
    if (it.mins == null) take(/(?:^|\s)(\d+(?:\.\d+)?)\s*(minutes?|mins?|m|hours?|hrs?|h)\b/i, function (m) { it.mins = Math.round(+m[1] * (/^h/i.test(m[2]) ? 60 : 1)); });
    if (it.mins == null) take(/\((\d{1,3})\)/, function (m) { it.mins = +m[1]; });
    /* dates */
    /* one date per line: once a day is known, later day words stay in the title ("email Dan today about the Monday meeting") */
    function setDay(k) { if (it.hasDate) return false; it.day = k; it.hasDate = true; }
    var tonight = false, DP = '(?=\\s+(?:morning|afternoon|evening|night)\\b)';
    take(/\btoday\b/i, function () { if (setDay(today) === false) return false; it.appDay = true; });
    take(/\btonight\b/i, function () { tonight = true; if (!it.hasDate) { setDay(today); it.appDay = true; } });
    take(/\b(tomorrow|tmrw|tmr)\b/i, function () { if (setDay(SL.addDays(today, 1)) === false) return false; it.relDay = true; });
    take(/\bnext week\b/i, function () { return setDay(nextDow(today, SL.doc.settings.weekStart, false)); });
    take(/\bin\s+(\d{1,3})\s+days?\b/i, function (m) { if (setDay(SL.addDays(today, +m[1])) === false) return false; it.relDay = true; });
    take(/\bin\s+(\d{1,2}|an?)\s+weeks?\b/i, function (m) { return setDay(SL.addDays(today, 7 * (/^an?$/i.test(m[1]) ? 1 : +m[1]))); });
    take(/\b(?:on\s+|this\s+|next\s+|by\s+)?(sunday|monday|tuesday|wednesday|thursday|friday|saturday)\b(?!['\u2019]s)/i, function (m) { return setDay(nextDow(today, WD.indexOf(m[1].toLowerCase()), false)); });
    take(new RegExp('\\b(sun|sat)\\b' + DP, 'i'), function (m) { return setDay(nextDow(today, WD3[m[1].toLowerCase()], false)); });
    take(/\b(?:(on|this|next|by)\s+)?(sun|mon|tues?|weds?|thu(?:rs?)?|fri|sat)\b(?!['\u2019]s)/i, function (m) { var w = m[2].toLowerCase(); if ((w === 'sun' || w === 'sat') && !m[1]) return false; return setDay(nextDow(today, WD3[w], false)); });
    take(/\bon the\s+(\d{1,2})(?:st|nd|rd|th)?\b/i, function (m) { var n = +m[1]; if (n < 1 || n > 31 || it.hasDate) return false; it.billDay = n; setDay(nextDom(today, n)); });
    take(/\b(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\.?\s+(\d{1,2})(?:st|nd|rd|th)?\b(?:,?\s+(20\d\d)\b)?/i, function (m) {
      var mo = -1, w = m[1].toLowerCase().slice(0, 3); MO.forEach(function (x, i) { if (x.slice(0, 3) === w) mo = i; }); var n = +m[2]; if (mo < 0 || n < 1 || n > 31 || it.hasDate) return false;
      if (m[3]) return setDay(m[3] + '-' + SL.pad(mo + 1) + '-' + SL.pad(Math.min(n, SL.lastDom(+m[3], mo))));
      return setDay(nextMD(today, mo, n));
    });
    /* 3/14 is a date; "1/2 gallon" and "3/4 cup" are amounts and stay as written */
    take(/(?:^|\s)(\d{1,2})\/(\d{1,2})(?=\s|$)(?!\s+(?:cups?|gallons?|gal|lbs?|pounds?|oz|ounces?|tsp|tbsp|teaspoons?|tablespoons?|pints?|quarts?|dozen|sticks?|cans?|inch(?:es)?|in|ft|feet|kg|g|l|ml|liters?|litres?|a|an|of|the|hour|hours|mile|miles|price|off|size|tank|cup|bag|box|pack|bottle|pound|price)\b)/i, function (m) { var mo = +m[1] - 1, n = +m[2]; if (mo < 0 || mo > 11 || n < 1 || n > 31 || it.hasDate) return false; return setDay(nextMD(today, mo, n)); });
    /* time. Without am or pm, 1 to 6 means the afternoon; with "tonight", "evening" or "dinner" in the line, 5 to 11 means the evening. */
    var eve = tonight || /\b(evening|dinner|supper|tonight)\b/i.test(raw);
    function guess(hh) { if (hh >= 1 && hh <= 6) return hh + 12; if (eve && hh >= 5 && hh <= 11) return hh + 12; return hh; }
    function setAt(hh, mm) { if (it.at == null && hh >= 0 && hh < 24 && mm >= 0 && mm < 60) it.at = SL.pad(hh) + ':' + SL.pad(mm); }
    /* "3-4pm", "from 2 to 4pm", "9:30am-11am": it starts at the first time and lasts until the second */
    take(/\b(?:from\s+|at\s+)?(\d{1,2})(?::(\d{2}))?\s*(a\.?m\.?|p\.?m\.?)?\s*(?:-|\u2013|to|until|till)\s*(\d{1,2})(?::(\d{2}))?\s*(a\.?m\.?|p\.?m\.?)(?=\s|$|[,.])/i, function (m) {
      var h1 = +m[1], h2 = +m[4]; if (h1 < 1 || h1 > 12 || h2 < 1 || h2 > 12 || it.at != null) return false;
      var e = (h2 % 12 + (/^p/i.test(m[6]) ? 12 : 0)) * 60 + +(m[5] || 0), a;
      if (m[3]) a = (h1 % 12 + (/^p/i.test(m[3]) ? 12 : 0)) * 60 + +(m[2] || 0);
      else { a = (h1 % 12 + (/^p/i.test(m[6]) ? 12 : 0)) * 60 + +(m[2] || 0); if (a >= e) a -= 720; if (a < 0) a += 1440; }
      setAt(Math.floor(a / 60), a % 60); var len = (e - a + 1440) % 1440; if (it.mins == null && len > 0 && len <= 720) it.mins = len;
    });
    take(/\b(?:at\s+|@\s*)?(\d{1,2})(?::(\d{2}))?\s*(a\.?m\.?|p\.?m\.?)(?=\s|$|[,.])/i, function (m) { var hh = +m[1] % 12; if (/^p/i.test(m[3])) hh += 12; if (+m[1] > 12 || it.at != null) return false; setAt(hh, +(m[2] || 0)); });
    take(/\b(?:at\s+|@\s*)?(\d{1,2}):(\d{2})\b/, function (m) { if (it.at != null || +m[1] > 23 || +m[2] > 59) return false; setAt(m[1].length === 2 && m[1].charAt(0) === '0' ? +m[1] : guess(+m[1]), +m[2]); });
    take(/\b(?:at\s+|@\s*)(\d{1,2})(?=\s|$|[,.])/i, function (m) { if (it.at != null) return false; var n = +m[1]; if (n < 1 || n > 12) return false; setAt(guess(n), 0); });
    take(/\b(?:at\s+)?noon\b/i, function () { if (it.at != null) return false; setAt(12, 0); });
    take(/\b(?:at\s+)?midnight\b/i, function () { if (it.at != null) return false; setAt(0, 0); });
    if (it.at == null) {
      /* "morning" is a time only where it reads as one: "in the morning", "this evening", "tomorrow morning", or as the last word.
         "watch The Morning Show" keeps its words. */
      var sm = SL.startMin(), dm = (sm + SL.spanMin()) % 1440, dated = it.hasDate || tonight;
      var part = function (word, at) {
        if (it.at != null) return;
        if (!take(new RegExp('\\b(?:in the|this|early|late)\\s+' + word + '\\b', 'i'), function () { it.at = at; }) && dated)
          take(new RegExp('^\\s*' + word + '\\b|\\b' + word + '\\s*$', 'i'), function () { it.at = at; });
      };
      part('morning', SL.toHM(sm + 60)); part('afternoon', '14:00'); part('evening', SL.toHM(dm - 120));
      if (tonight && it.at == null) it.at = SL.toHM(dm - 60);
    }
    /* Money. A line is money only when it says so: a currency sign, a leading spent/paid/bought,
       or a bill word with "monthly" or "on the 3rd". "5k run", "10 pushups" and "12 lunch" are just things to do. */
    var cur = SL.doc.settings.currency || '$', SIGN = '(?:[$\u20AC\u00A3\u00A5]|' + cur.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')';
    var NUM = '(\\d[\\d.,]*\\d|\\d)';
    var dollar = new RegExp(SIGN + '\\s?' + NUM + '(k\\b)?', 'i').exec(s), post = dollar ? null : new RegExp('(?:^|\\s)' + NUM + '\\s?(?:[\u20AC\u00A3]|' + (/[a-z0-9]/i.test(cur) ? '(?!)' : cur.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')) + ')(?=\\s|$)').exec(s);
    var bare = new RegExp('(?:^|\\s)' + NUM + '(?=\\s|$)').exec(s);
    var signed = dollar || post, amt = null, amtM = signed || bare;
    if (amtM) { amt = SL.readNum(amtM[1]); if (dollar && dollar[2]) amt *= 1000; if (amt == null || isNaN(amt)) { amt = null; amtM = null; signed = null; } }
    function useAmount() { it.amount = amt; s = s.slice(0, amtM.index) + ' ' + s.slice(amtM.index + amtM[0].length); }
    var rest = s.trim(), w = words(rest), first = w[0] || '', moneyOn = !SL.doc.settings.hidden.money;
    var hasBillWord = w.some(function (x) { return lexB[x]; });
    var learnt = (SL.doc.settings.learnt || {})[first];

    /* a day was given by the place it was typed in */
    if (ctx.day) {
      it.kind = 'thing'; if (!it.hasDate) it.day = ctx.day; if (ctx.at && it.at == null) it.at = ctx.at;
      it.title = clean(rest) || clean(raw); return it;
    }
    if (ctx.at && it.at == null) { it.at = ctx.at; }
    var spentStart = /^(spent|paid|bought)\b/i.test(rest);
    /* a small whole number in front of a word is a count ("2 bills", "6 people"), not a price */
    var countLike = !signed && amt != null && amt < 10 && amt % 1 === 0 && amtM && /^\s*[a-z]/i.test(s.slice(amtM.index + amtM[0].length));
    var billCue = it.repeat === 'month' || it.billDay != null;
    if (learnt === 'loose' && !it.hasDate && it.at == null) { it.kind = 'loose'; }
    else if (learnt && /^list:/.test(learnt) && SL.doc.lists.some(function (l) { return 'list:' + l.id === learnt; })) { it.kind = 'list'; it.list = learnt.slice(5); }
    else if (moneyOn && amt != null && spentStart) {
      useAmount(); it.kind = 'spent'; it.day = it.hasDate && it.day <= today ? it.day : today; it.at = null;
      s = s.replace(/^\s*(spent|paid|bought)\b/i, '').replace(/^\s*(on|for)\b/i, '');
    }
    else if (moneyOn && amt != null && hasBillWord && (billCue || signed) && !countLike && !/^(call|email|ask|text)\b/i.test(rest)) {
      useAmount(); it.kind = 'bill'; if (it.billDay == null) it.billDay = it.hasDate ? +it.day.slice(8) : SL.parseKey(today).getDate();
    }
    else if (moneyOn && signed && !it.hasDate && it.at == null && !it.repeat) {
      useAmount(); it.kind = 'spent'; it.day = today; s = s.replace(/^\s*(on|for)\b/i, '');
    }
    else if (/^buy\b/i.test(rest) || (/^(get|pick up|grab)\b/i.test(rest) && allGrocery(rest.replace(/^(get|pick up|grab)\s+/i, ''))) || (allGrocery(rest) && !it.hasDate && it.at == null && !(!signed && amt != null && (amt >= 10 || amt % 1 !== 0)))) {
      it.kind = 'list'; it.list = 'groceries'; s = s.replace(/^\s*(buy|get|pick up|grab)\b/i, '');
    }
    else if (/^(someday|some day|maybe|one day)\b[\s,:]*/i.test(rest)) { it.kind = 'list'; it.list = 'someday'; s = s.replace(/^\s*(someday|some day|maybe|one day)\b[\s,:]*/i, ''); }
    else if (it.hasDate || it.at != null) {
      it.kind = 'thing';
      if (!it.hasDate) { it.day = today; if (SL.offOf(it.at) < SL.minsSinceStart() - 5) it.day = SL.addDays(today, 1); }
      /* "tomorrow 8:30am" names a calendar date. For someone whose day starts at noon, 8:30 belongs to the day before. */
      else if (it.at != null && !it.appDay && !it.relTime && !it.repeat) {
        /* "tomorrow" counts from the calendar date when the app day and the calendar disagree by design (night shifts) */
        var r0 = SL.rollMin(), ref = r0 >= 0 && r0 <= 720 ? today : SL.key(SL.now());
        it.day = SL.appDayFor(it.relDay ? SL.addDays(it.day, SL.diffDays(today, ref)) : it.day, it.at);
      }
    }
    else if (it.repeat) { it.kind = 'thing'; it.day = today; it.hint = 'rhythm'; }
    else {
      it.kind = 'loose';
      if (hasBillWord) it.hint = 'bill';
      else if (w.some(function (x) { return lexG[x]; }) && w.length <= 4) it.hint = 'groceries';
      else if (VERBS.test(rest)) it.hint = 'tomorrow';
      else if (/^(that|the|a|an)\b/i.test(rest) || /\b(mentioned|idea|thought|recommend)/i.test(rest)) it.hint = 'note';
    }
    if (it.kind === 'list' && !SL.doc.lists.some(function (l) { return l.id === it.list; })) { it.kind = 'loose'; it.hint = null; }
    if (it.tag && it.kind !== 'spent') { var L = SL.doc.lists.filter(function (l) { return l.name.toLowerCase().replace(/\s+/g, '-') === it.tag; })[0]; if (L) { it.kind = 'list'; it.list = L.id; } else s += ' #' + it.tag; }
    it.bare = !clean(s); it.title = clean(s) || clean(raw);
    return it;
  }

  var WDS = '(?:sunday|monday|tuesday|wednesday|thursday|friday|saturday|sun|mon|tues?|weds?|thu(?:rs?)?|fri|sat)s?';
  SL.parse = function (text, ctx) {
    ctx = ctx || {};
    var parts = [];
    /* a line that starts with note: or idea: is one note, commas and all */
    String(text || '').split(/\n/).forEach(function (line) {
      if (/^\s*(note|idea|remember)\s*:/i.test(line)) { parts.push(line.trim()); return; }
      line.split(/;|,\s+|\s+and then\s+/i).forEach(function (x) { parts.push(x.trim()); });
    });
    parts = parts.filter(Boolean);
    /* a piece that is only a time or a date belongs to the piece before it: "call mom tomorrow, 3pm", "flight Jan 14, 2027" */
    var joined = [];
    parts.forEach(function (p) {
      var prev = joined.length ? joined[joined.length - 1] : null;
      if (prev != null && !/^\s*(note|idea|remember)\s*:/i.test(prev)) {
        if (/^20\d\d$/.test(p)) { joined[joined.length - 1] = prev + ', ' + p; return; }
        var probe = parseOne(p, {});
        if (probe.bare && (probe.hasDate || probe.at != null)) { joined[joined.length - 1] = prev + ' ' + p; return; }
      }
      joined.push(p);
    });
    /* "gym every tuesday and thursday" is two repeats */
    var multi = new RegExp('\\bevery\\s+(' + WDS + '(?:\\s*(?:,|&|and|\\+)\\s*' + WDS + ')+)\\b', 'i'), expanded = [];
    joined.forEach(function (p) {
      var m = multi.exec(p);
      if (!m) { expanded.push(p); return; }
      m[1].split(/\s*(?:,|&|\band\b|\+)\s*/i).filter(Boolean).forEach(function (d) { expanded.push(p.slice(0, m.index) + 'every ' + d + p.slice(m.index + m[0].length)); });
    });
    var out = [];
    expanded.forEach(function (p, i) {
      var c = { day: ctx.day, list: ctx.list, at: i === 0 ? ctx.at : null };
      if (ctx.at && !ctx.day) c.at = i === 0 ? ctx.at : null;
      var it = parseOne(p, c);
      if (it.kind === 'list' && it.list === 'groceries' && /\s(and|&)\s/i.test(it.title)) {
        it.title.split(/\s+(?:and|&)\s+/i).forEach(function (g) { var x = {}; for (var k in it) x[k] = it[k]; x.title = g.charAt(0).toUpperCase() + g.slice(1); if (x.title) out.push(x); });
      } else out.push(it);
    });
    return out;
  };

  /* ---------- destinations ---------- */
  SL.destLabel = function (it) {
    var t = SL.t;
    if (it.kind === 'thing') return SL.dayWords(it.at ? SL.calDayOf(it.day, it.at) : it.day) + (it.at ? ' ' + SL.fmtTime(it.at) : '') + (it.repeat ? ', ' + t('rep.' + it.repeat) : '');
    if (it.kind === 'list') { var l = SL.doc.lists.filter(function (x) { return x.id === it.list; })[0]; return l ? l.name : t('dest.loose'); }
    if (it.kind === 'bill') return t('dest.bill', { day: SL.ord(it.billDay || 1) });
    if (it.kind === 'spent') return t('dest.spent', { amount: SL.money(it.amount || 0, { show: true }) });
    if (it.kind === 'note') return t('dest.note');
    if (it.kind === 'rhythm') return t('dest.rhythm');
    return t('dest.loose');
  };
  SL.destCycle = function (it) {
    var today = SL.today(), out = [{ kind: 'thing', day: today }, { kind: 'thing', day: SL.addDays(today, 1) }, { kind: 'loose' }];
    SL.doc.lists.forEach(function (l) { out.push({ kind: 'list', list: l.id }); });
    out.push({ kind: 'note' });
    if (it._amount != null && !SL.doc.settings.hidden.money) { out.push({ kind: 'bill' }); out.push({ kind: 'spent' }); }
    if (!SL.doc.settings.hidden.rhythms) out.push({ kind: 'rhythm' });
    return out;
  };
  SL.destNext = function (it) {
    if (it._amount === undefined) { it._amount = it.amount != null ? it.amount : (function () { var m = /(\d[\d.,]*\d|\d)/.exec(it.raw); return m ? SL.readNum(m[1]) : null; })(); it._title = it.title; }
    var c = SL.destCycle(it), i = -1;
    c.forEach(function (d, j) { if (d.kind === it.kind && (d.kind !== 'thing' || d.day === it.day) && (d.kind !== 'list' || d.list === it.list)) i = j; });
    var n = c[(i + 1) % c.length];
    it.kind = n.kind; it.list = n.list || null;
    if (n.kind === 'thing') it.day = n.day;
    if (n.kind === 'bill' || n.kind === 'spent') { it.amount = it._amount; if (n.kind === 'bill' && it.billDay == null) it.billDay = SL.parseKey(SL.today()).getDate(); if (n.kind === 'spent') it.day = SL.today(); }
    if (n.kind === 'note') it.body = it.body || it.raw;
    it.changed = true;
    return it;
  };

  /* ---------- apply ---------- */
  SL.applyCapture = function (items, o) {
    o = o || {};
    if (!items.length) return null;
    var snap = JSON.stringify(SL.doc), n = { arc: 0, all: items.length }, made = [];
    items.forEach(function (it) {
      var title = (it.title || it.raw || '').slice(0, 300);
      if (it.changed) { var fw = (words(it.raw)[0] || ''); if (fw && fw.length > 2) { var L = SL.doc.settings.learnt; if (Object.keys(L).length < 200 || L[fw]) { if (it.kind === 'loose') L[fw] = 'loose'; else if (it.kind === 'list') L[fw] = 'list:' + it.list; } } }
      if (it.kind === 'thing') {
        var th = SL.newThing({ title: title, day: it.day || SL.today(), at: it.at, mins: it.mins, matters: !!it.matters });
        if (it.repeat) th.repeat = { every: it.repeat, anchor: th.day };
        SL.doc.things.push(th); made.push({ it: it, th: th }); if (th.at && th.day === SL.today()) n.arc++;
      } else if (it.kind === 'list') {
        var t2 = SL.newThing({ title: title, list: it.list, matters: !!it.matters }); SL.doc.things.push(t2); made.push({ it: it, th: t2 });
      } else if (it.kind === 'note') {
        SL.doc.notes.unshift({ id: SL.uid(), title: title, body: it.body || it.raw, pinned: false, created: SL.now().toISOString(), edited: SL.now().toISOString(), ex: false }); made.push({ it: it });
      } else if (it.kind === 'bill') {
        SL.doc.money.bills.push({ id: SL.uid(), name: title, amount: it.amount || 0, repeat: 'month', day: it.billDay || 1, date: null, paid: {}, ex: false }); made.push({ it: it });
      } else if (it.kind === 'spent') {
        SL.doc.money.spent.push({ id: SL.uid(), amount: it.amount || 0, what: title, tag: it.tag || null, day: it.day || SL.today(), ex: false }); made.push({ it: it });
      } else if (it.kind === 'rhythm') {
        SL.doc.rhythms.push({ id: SL.uid(), name: title, part: 'any', days: [0, 1, 2, 3, 4, 5, 6], overcast: false, created: SL.now().toISOString(), ex: false }); made.push({ it: it });
      } else {
        var t3 = SL.newThing({ title: title, loose: true, hint: it.hint || null, mins: it.mins, matters: !!it.matters }); SL.doc.things.push(t3); made.push({ it: it, th: t3 });
      }
    });
    if (!SL.doc.settings.hints.arc && n.arc) SL.doc.settings.hints.arc = 1;
    SL.save(); SL.render();
    var msg = n.all === 1 ? SL.t('cap.kept1', { dest: SL.destLabel(items[0]) }) : SL.t('cap.kept', { n: n.all }) + (n.arc ? ' ' + SL.t('cap.onarc', { n: n.arc }) : '');
    if (!o.silent) SL.snapToast(msg, snap);
    SL.sound.play('capture');
    return { made: made, counts: n };
  };
})();
