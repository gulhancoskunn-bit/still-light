/* Still Light · sample: Maya's planner. Every row carries ex:true so it can be cleared. */
(function () {
  'use strict';
  var SL = window.SL;
  var POOL = ['Meds and water', 'Inbox to zero-ish', 'Sketch warm-ups', 'Call the bank', 'Laundry', 'Client call with Fold Studio', 'Take out the recycling', 'Invoice sent', 'Walk by the canal', 'Thumbnails for the poster', 'Groceries', 'Clean the desk', 'Reply to Sam', 'Vet reminder booked', 'Color tests', 'Lunch away from the desk', 'Bike tires pumped', 'Portfolio page updated', 'Dishes', 'Stretch', 'Texted Mom back', 'Library run', 'Final files exported', 'Watered the plants', 'Printed proofs', 'Paid the phone bill', 'Changed the sheets', 'Mood board', 'Read for twenty minutes', 'Cooked something real', 'Sorted the post', 'Sent the contract', 'Biscuit to the vet', 'Farmers market', 'Scanned the receipts', 'Lettering practice', 'Backed up the laptop', 'Swept the hallway', 'Called Dad', 'Booked the dentist'];
  var LINES = ['Slow start, decent finish.', 'Got the big one done before lunch.', 'Tired. Stopped early and it was fine.', 'The walk fixed more than the coffee did.', 'Nothing clever today. Just steady.', 'Too many tabs open, in every sense.', 'Good light in the studio this afternoon.', 'Said no to one thing. Felt strange, then good.', 'Biscuit sat on the sketches again.', 'Rain all day. Stayed in and drew.', 'Finished something I had been avoiding.', 'Could not start until three. Then two good hours.', 'Called home. Glad I did.', 'A quiet one.'];

  SL.sample = function (doc, o) {
    o = o || {};
    var today = SL.today(), T = function (n) { return SL.addDays(today, n); }, nowOff = SL.minsSinceStart(), p = SL.pNow();
    var iso = function (k, at) { var d = SL.parseKey(k), m = SL.hm(at || '12:00'); d.setMinutes(m); return d.toISOString(); };
    function thing(title, x) { var th = SL.newThing(x || {}); th.title = title; th.ex = true; th.id = 'ex' + SL.hash(title + (th.day || '') + (th.list || '')).toString(36); doc.things.push(th); return th; }
    var dToday = doc.days[today] = doc.days[today] || { rhythms: {}, overcast: false, feel: null, note: '', focus: 0, stars: [] };
    function star(th, focus) { dToday.stars.push({ id: th.id, title: th.title, size: th.size || 'm', focus: focus || 0, ex: true }); }
    function done(th, at, focus) { th.done = iso(today, at); th.doneDay = today; if (focus) { th.focus = focus; dToday.focus = (dToday.focus || 0) + focus; } star(th, focus); }
    /* today */
    [['08:00', 'Meds and water', 5, 's'], ['09:30', 'Sketches for the bakery logo', 90, 'b', 50], ['11:30', 'Reply to Dana about the invoice', 10, 's'], ['12:30', 'Lunch away from the desk', 30, 's'],
      ['14:00', 'Call the dentist', 10, 's', 0, true], ['15:00', 'Bakery logo: color pass', 60, 'm', 25], ['17:15', 'Walk to the post office', 25, 's'], ['19:00', 'Dinner with Jo', 90, 'm', 0, true], ['21:00', 'Call Mom', 20, 's']
    ].forEach(function (r) {
      var th = thing(r[1], { day: today, at: r[0], mins: r[2], size: r[3], matters: !!r[5] });
      if (SL.offOf(r[0]) + Math.min(r[2], 20) <= nowOff) done(th, SL.toHM(SL.hm(r[0]) + r[2]), r[4]);
    });
    var w1 = thing('Water the plants', { day: today, size: 's' }), w2 = thing('Renew library card', { day: today, size: 's' }), w3 = thing('Back up laptop', { day: today, size: 'm' });
    if (p > 0.5) { done(w1, '13:20'); done(w3, '16:10'); }
    if (p > 1) { dToday.feel = null; }
    /* the week ahead */
    thing('Studio day', { day: T(1), at: '10:00', mins: 240, size: 'b' }); thing('Gym intro', { day: T(1), at: '18:00', mins: 45, size: 'm' });
    thing('Finish bakery logo', { day: T(2), matters: true, size: 'b' });
    thing('Deliver logo files', { day: T(3), at: '11:00', mins: 20, size: 'm' }); thing('Drinks with Sam', { day: T(3), at: '19:30', mins: 120 });
    thing('Farmers market', { day: T(4), at: '09:30', mins: 60 }); thing('Biscuit vet check', { day: T(4), at: '14:00', mins: 45, size: 'm' });
    var dad = thing("Dad's birthday", { day: T(9) }); dad.repeat = { every: 'year', anchor: T(9) };
    thing('Dentist', { day: T(14), at: '09:00', mins: 45 });
    /* keep */
    [['passport photos', null], ['that podcast Jo mentioned', 'note'], ['return the blue jacket', null, T(-3)], ['look into a standing desk', null], ['ask landlord about the radiator', 'tomorrow']].forEach(function (r, i) {
      var th = thing(r[0].charAt(0).toUpperCase() + r[0].slice(1), { loose: true, hint: r[1], from: r[2] || null }); th.created = new Date(SL.nowMs() - (i + 1) * 36e5).toISOString();
    });
    [['todo', ['Update portfolio site', 'File Q4 receipts', 'Fix bike light']], ['groceries', ['Oat milk', 'Eggs', 'Lemons', 'Cat food', 'Coffee']], ['someday', ['Learn to screen print', 'A week in Lisbon', 'Read the Le Guin essays']]].forEach(function (l) {
      if (doc.lists.some(function (x) { return x.id === l[0]; })) l[1].forEach(function (x) { thing(x, { list: l[0] }); });
    });
    [['Bakery logo ideas', 'Wheat sheaf is overdone. Try the oven door as a sunrise.\nWarm brown, one orange. Hand lettering for the name.\nAsk about the paper bags: one color print only.', true],
      ['Questions for the accountant', 'Can the studio share count as rent?\nQuarterly or yearly for the tax pot?\nWhat to keep from the Lisbon trip if it is half work.', false],
      ['Flat: wifi and meter readings', 'Gas meter is in the hall cupboard, left side.\nRouter restarts if you hold the back button for ten seconds.\nLandlord prefers email.', false]].forEach(function (n, i) {
      doc.notes.push({ id: 'exn' + i, title: n[0], body: n[1], pinned: n[2], created: iso(T(-9 - i * 6)), edited: iso(T(-1 - i * 4)), ex: true });
    });
    /* rhythms and their moons */
    var R = [['Meds', 'morning', 27, true, 0.05], ['Open the curtains', 'morning', 22, false, 0.1], ['Ten minutes of stretching', 'morning', 11, false, 9], ['Eat something real', 'midday', 19, true, 0.45], ['Phone out of the bedroom', 'evening', 8, false, 9], ['Night note', 'evening', 16, false, 9], ['Text one person back', 'any', 14, false, 9]];
    R.forEach(function (r, i) {
      var id = 'exr' + i; doc.rhythms.push({ id: id, name: r[0], part: r[1], days: [0, 1, 2, 3, 4, 5, 6], overcast: r[3], created: iso(T(-60)), ex: true });
      var todayOn = p > r[4] && p >= 0, need = r[2] - (todayOn ? 1 : 0), idx = [], rnd = SL.rand(100 + i), j;
      if (todayOn) dToday.rhythms[id] = true;
      for (j = 1; j < 28; j++) idx.push(j);
      for (j = idx.length - 1; j > 0; j--) { var q = Math.floor(rnd() * (j + 1)), tmp = idx[j]; idx[j] = idx[q]; idx[q] = tmp; }
      idx.slice(0, need).forEach(function (n) { var k = T(-n), d = doc.days[k] = doc.days[k] || { rhythms: {}, overcast: false, feel: null, note: '', focus: 0, stars: [], ex: true }; d.rhythms[id] = true; });
    });
    /* nights */
    var recent = [['Got the invoice out. Tired but not flattened.', 'fair', ['Send invoice to the bakery', 'Laundry', 'Meds and water', 'Thumbnails, round two', 'Walk by the canal', 'Dishes'], 40],
      ['Did nothing on purpose. It helped.', 'bright', ['Slept in', 'Read for an hour'], 0],
      ['Market, then slept the afternoon. Biscuit approved.', 'fair', ['Farmers market', 'Changed the sheets', 'Called Dad', 'Cooked something real'], 0],
      ['Long day at the studio. Good tired.', 'bright', ['Studio day', 'Color tests', 'Client call with Fold Studio', 'Printed proofs', 'Meds and water', 'Groceries', 'Reply to Sam', 'Bike tires pumped'], 95],
      ['Foggy head. One thing, and that was enough.', 'hazy', ['Sent the contract'], 0, true],
      ['Finally started the bakery sketches.', 'fair', ['Mood board', 'Sketch warm-ups', 'Library run', 'Inbox to zero-ish', 'Texted Mom back'], 50]];
    recent.forEach(function (r, i) {
      var k = T(-1 - i), d = doc.days[k] = doc.days[k] || { rhythms: {}, stars: [] };
      d.ex = true; d.note = r[0]; d.feel = r[1]; d.focus = r[3]; d.overcast = !!r[4];
      d.stars = r[2].map(function (title, j) { return { id: 'exs' + k + j, title: title, size: j % 4 === 0 ? 'b' : j % 3 === 0 ? 's' : 'm', focus: j === 0 && r[3] ? r[3] : 0, ex: true }; });
    });
    if (o.history === 'year') {
      var rnd = SL.rand(20270112), startK = '2026-03-02', n = Math.max(0, SL.diffDays(startK, today)), k, i2;
      if (SL.diffDays(startK, today) > 400 || SL.diffDays(startK, today) < 30) { n = 316; startK = T(-316); }
      var quiet = {}, ocDays = {};
      for (i2 = 0; i2 < 9; i2++) quiet[SL.addDays(startK, 104 + i2)] = 1;
      for (i2 = 0; i2 < 5; i2++) quiet[SL.addDays(startK, 226 + i2)] = 1;
      while (Object.keys(ocDays).length < 13) ocDays[SL.addDays(startK, Math.floor(rnd() * (n - 8)))] = 1;
      for (i2 = 0; i2 < n - 6; i2++) {
        k = SL.addDays(startK, i2); var wd = SL.parseKey(k).getDay(), r1 = rnd(), r2 = rnd(), r3 = rnd(), r4 = rnd(), r5 = rnd();
        var d = doc.days[k] = doc.days[k] || { rhythms: {}, stars: [] }; d.ex = true; d.stars = []; d.note = ''; d.focus = 0; d.feel = null; d.overcast = false;
        if (quiet[k]) continue;
        var basis = wd === 0 ? 2 : wd === 6 ? 4 : 7, cnt = Math.max(0, Math.min(11, Math.round(basis * (0.35 + r1 * 1.15) + (i2 / n) * 1.5)));
        if (ocDays[k]) { d.overcast = true; cnt = Math.min(cnt, 1 + Math.floor(r1 * 2)); }
        if (r5 < 0.05) cnt = 0;
        for (var j = 0; j < cnt; j++) { var ti = Math.floor(rnd() * POOL.length); d.stars.push({ id: 'exs' + k + j, title: POOL[ti], size: rnd() < 0.2 ? 'b' : rnd() < 0.4 ? 's' : 'm', focus: 0, ex: true }); }
        if (cnt) d.feel = ocDays[k] ? (r2 < 0.6 ? 'hazy' : 'heavy') : r2 < 0.3 ? 'bright' : r2 < 0.7 ? 'fair' : r2 < 0.9 ? 'hazy' : 'heavy';
        if (cnt && r3 < 0.45) { d.focus = 15 + Math.round(r4 * 21) * 5; d.stars[0].focus = d.focus; }
        if (cnt && r4 < 0.72) d.note = LINES[Math.floor(r1 * LINES.length)];
      }
    }
    /* money */
    var dom = SL.parseKey(today).getDate(), mk = function (n) { var k = T(-n); return k.slice(0, 7) === today.slice(0, 7) ? k : today.slice(0, 8) + '01'; };
    doc.money.ins.push({ id: 'exi1', name: 'Retainer, Fold Studio', amount: 1800, day: 1, ex: true }, { id: 'exi2', name: 'Bakery project', amount: 1400, day: 5, ex: true });
    var rent = { id: 'exb1', name: 'Rent', amount: 950, repeat: 'month', day: 1, date: null, paid: {}, ex: true };
    if (dom >= 1) rent.paid[today.slice(0, 8) + '01'] = today.slice(0, 8) + '01';
    doc.money.bills.push(rent, { id: 'exb2', name: 'Internet', amount: 35, repeat: 'month', day: 14, date: null, paid: {}, ex: true }, { id: 'exb3', name: 'Phone', amount: 25, repeat: 'month', day: 18, date: null, paid: {}, ex: true },
      { id: 'exb4', name: 'Studio share', amount: 180, repeat: 'month', day: 20, date: null, paid: {}, ex: true }, { id: 'exb5', name: 'Software', amount: 22, repeat: 'month', day: 22, date: null, paid: {}, ex: true }, { id: 'exb6', name: 'Insurance', amount: 64, repeat: 'month', day: 27, date: null, paid: {}, ex: true });
    doc.money.bills.forEach(function (b) { if (b.ex && b.day < dom - 1) b.paid[today.slice(0, 8) + SL.pad(b.day)] = today.slice(0, 8) + SL.pad(b.day); });
    doc.money.pots.push({ id: 'exp1', name: 'Tax', monthly: 480, goal: null, saved: 0, ex: true }, { id: 'exp2', name: 'Lisbon', monthly: 100, goal: 1200, saved: 300, ex: true }, { id: 'exp3', name: 'Rainy day', monthly: 75, goal: null, saved: 0, ex: true });
    [[0, 6.5, 'Coffee'], [0, 18, 'Post office'], [1, 42, 'Groceries'], [1, 12, 'Lunch'], [2, 86.4, 'Groceries'], [3, 80, 'Train tickets'], [4, 72, 'Art supplies'], [5, 150, 'Vet deposit'], [5, 15.3, 'Lunch'], [6, 60, 'Dinner out'], [7, 22.8, 'Card and gift'], [8, 67, 'Printer ink and paper'], [9, 285, 'Winter coat'], [10, 120, 'Groceries']
    ].forEach(function (s, i) { doc.money.spent.push({ id: 'exm' + i, amount: s[1], what: s[2], tag: null, day: mk(s[0]), ex: true }); });
    return doc;
  };
})();
