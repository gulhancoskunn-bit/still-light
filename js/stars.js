/* Still Light · stars: day stars, night skies, small nights, the year in light, the poster. Canvas 2D. */
(function () {
  'use strict';
  var SL = window.SL, $ = SL.$;
  var St = SL.stars = {};
  var FEEL = { bright: '#F2B45A', fair: '#E9DFC8', hazy: '#9FB0C2', heavy: '#4A5683' };
  St.FEEL = FEEL;

  St.pos = function (id, W, H, top, bottom, av) {
    var a = SL.hash(String(id)), b = SL.hash('y' + id);
    var p = { x: (0.08 + 0.84 * ((a % 10007) / 10007)) * W, y: ((top == null ? 0.06 : top) + ((bottom == null ? 0.52 : bottom) - (top == null ? 0.06 : top)) * ((b % 10009) / 10009)) * H };
    /* keep lights off the words: slide them into the clear sky beside or below the sentence */
    if (av && p.x < av.x1 && p.y > av.y0 && p.y < av.y1) {
      if (av.x1 < W * 0.8) p.x = av.x1 + (W * 0.95 - av.x1) * (p.x / av.x1);
      else p.y = av.y1 + 8 + ((bottom == null ? 0.52 : bottom) * H - av.y1 - 8) * ((p.y - av.y0) / (av.y1 - av.y0));
    }
    return p;
  };
  function radius(s) { return (s.size === 'b' ? 2.2 : s.size === 's' ? 1.05 : 1.55) + (s.focus ? 0.6 : 0); }
  function setup(c, W, H) {
    var dpr = Math.min(3, window.devicePixelRatio || 1);
    if (c.width !== Math.round(W * dpr) || c.height !== Math.round(H * dpr)) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); }
    var x = c.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0); return x;
  }
  /* points of light. o: color, alpha, time (ms, for twinkle), k (size scale), top/bottom (band of the canvas) */
  St.points = function (x, W, H, stars, o) {
    o = o || {}; var k = o.k || 1;
    stars.forEach(function (s, i) {
      var p = St.pos(s.id, W, H, o.top, o.bottom, o.avoid), r = radius(s) * k, a = o.alpha == null ? 1 : o.alpha;
      if (o.time != null) { var ph = (SL.hash('t' + s.id) % 1000) / 1000, per = 3000 + (SL.hash('p' + s.id) % 3000); a *= 0.7 + 0.3 * (0.5 + 0.5 * Math.sin((o.time / per + ph) * 6.283)); }
      x.globalAlpha = a; x.fillStyle = o.color || '#F1ECE0';
      x.beginPath(); x.arc(p.x, p.y, r, 0, 6.283); x.fill();
      if (o.halo !== false && r > 1.3) { x.globalAlpha = a * 0.16; x.beginPath(); x.arc(p.x, p.y, r * 2.6, 0, 6.283); x.fill(); }
      if (s.focus) {
        x.globalAlpha = a * 0.75; x.strokeStyle = o.color || '#F1ECE0'; x.lineWidth = Math.max(0.6, 0.7 * k); var L = r * 3.4;
        x.beginPath(); x.moveTo(p.x - L, p.y); x.lineTo(p.x + L, p.y); x.moveTo(p.x, p.y - L); x.lineTo(p.x, p.y + L); x.stroke();
      }
    });
    x.globalAlpha = 1;
  };
  /* the band of the live sky that lights may sit in: under the header, down into the dome of the arc */
  St.band = function () { var H = ($('#sky') || {}).clientHeight || 360; return { top: Math.min(0.2, 66 / H), bottom: window.innerWidth >= 1100 ? 0.68 : 0.8 }; };
  /* the live sky canvas: faint by day, full at night */
  var tw = null;
  St.sky = function () {
    var c = $('#stars'); if (!c || !SL.doc) return;
    var sky = $('#sky'), W = sky.clientWidth, H = sky.clientHeight; if (!W || !H) return;
    var x = setup(c, W, H); x.clearRect(0, 0, W, H);
    if (SL.state.viewDay !== 0) return;
    var d = SL.dayPeek(SL.today()), s = SL.skyNow || {}, p = SL.state.scrubP != null ? SL.state.scrubP : SL.pNow();
    var night = (p < 0 || p > 1) && s.ink === 'night', dusk = p > 0.93 || p < 0.02;
    var bd = St.band(), bottom = bd.bottom;
    St.points(x, W, H, d.stars || [], { color: night || s.ink === 'night' ? '#F1ECE0' : '#FFFFFF', alpha: night ? 1 : dusk ? 0.8 : 0.72, time: night && !SL.calm() ? performance.now() : null, top: bd.top, bottom: bottom, halo: night, avoid: St.avoid });
    var want = night && !SL.calm() && (d.stars || []).length && !document.hidden;
    if (want && !tw) tw = setInterval(function () { if (document.hidden) return; St.sky(); }, 83);
    if (!want && tw) { clearInterval(tw); tw = null; }
  };
  St.skyPos = function (id) {
    var sky = $('#sky'), r = sky.getBoundingClientRect(), bd = St.band(), p = St.pos(id, r.width, r.height, bd.top, bd.bottom, St.avoid);
    return { x: r.left + p.x, y: r.top + p.y };
  };
  /* which star is under a point of the live sky */
  St.hit = function (cx, cy, canvas, stars, o) {
    var r = canvas.getBoundingClientRect(), best = null, bd = 22 * 22;
    stars.forEach(function (s) { var p = St.pos(s.id, r.width, r.height, o && o.top, o && o.bottom, o && o.avoid), d = (p.x - (cx - r.left)) * (p.x - (cx - r.left)) + (p.y - (cy - r.top)) * (p.y - (cy - r.top)); if (d < bd) { bd = d; best = { s: s, x: p.x, y: p.y }; } });
    return best;
  };

  /* a night: dark sky tinted by how the day felt */
  St.nightBg = function (x, W, H, day, o) {
    o = o || {};
    var f = day && day.feel ? FEEL[day.feel] : null, L = SL.sky.toLab, M = SL.sky.mix, X = SL.sky.toHex;
    var g = x.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, f ? X(M(L('#070C1F'), L(f), 0.07)) : '#070C1F');
    g.addColorStop(0.6, f ? X(M(L('#0E1734'), L(f), 0.2)) : '#0E1734');
    g.addColorStop(1, f ? X(M(L('#1A2752'), L(f), 0.52)) : '#1A2752');
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    if (day && day.overcast) {
      var cg = x.createLinearGradient(0, H * 0.5, 0, H * 0.78);
      cg.addColorStop(0, 'rgba(200,208,224,0)'); cg.addColorStop(0.5, 'rgba(200,208,224,' + (o.mini ? 0.3 : 0.16) + ')'); cg.addColorStop(1, 'rgba(200,208,224,0)');
      x.fillStyle = cg; x.fillRect(0, H * 0.5, W, H * 0.28);
    }
  };
  St.night = function (c, day, o) {
    o = o || {};
    var W = c.clientWidth || o.w, H = c.clientHeight || o.h; if (!W || !H) return;
    var x = setup(c, W, H); St.nightBg(x, W, H, day, o);
    var stars = (day && day.stars) || []; if (o.max) stars = stars.slice(0, o.max);
    St.points(x, W, H, stars, { k: o.k || 1, top: o.top == null ? 0.1 : o.top, bottom: o.bottom == null ? 0.8 : o.bottom, halo: !o.mini });
  };

  /* the year in light: one strip per night, the last 365 */
  St.yearDays = function () { var t = SL.today(), out = []; for (var i = 364; i >= 0; i--) out.push(SL.addDays(t, -i)); return out; };
  /* A year drawn as one long horizon. Each night is a sliver: the ridge rises with the lights it gathered,
     its glow takes the color of how the day felt, and every light is a star in the sky above it. */
  var YF = { bright: '#F7B655', fair: '#F3E3C0', hazy: '#8FB3D6', heavy: '#6A63B4', none: '#34427A' };
  St.YFEEL = YF;
  St.yearDraw = function (x, X0, Y0, W, H, keys, o) {
    o = o || {};
    var n = keys.length, sw = W / n, L = SL.sky.toLab, M = SL.sky.mix, HX = SL.sky.toHex, i, j;
    var days = keys.map(function (k) { return SL.doc.days[k] || null; });
    var cnt = days.map(function (d) { return d ? Math.min(24, (d.stars || []).length) : 0; });
    var lab = days.map(function (d) { return L(YF[d && d.feel ? d.feel : 'none']); });
    var KR = 6, KER = []; for (i = -KR; i <= KR; i++) KER.push(Math.exp(-i * i / 14)); var ksum = KER.reduce(function (p, c) { return p + c; }, 0); KER = KER.map(function (v) { return v / ksum; });
    function smooth(arr, mixf, tight) { return arr.map(function (_, a) { var acc = null, wsum = 0; for (var q = -KR; q <= KR; q++) { var b = Math.min(n - 1, Math.max(0, a + q)), w = tight ? Math.exp(-q * q / 3.2) : KER[q + KR]; acc = mixf(acc, arr[b], w, wsum); wsum += w; } return acc; }); }
    var sc = smooth(cnt, function (acc, v, w) { return (acc || 0) + v * w; });
    var sl = smooth(lab, function (acc, v, w, ws) { return acc ? M(acc, v, w / (ws + w)) : v; }, true);
    var top = Math.max(12, Math.max.apply(null, sc));
    function ridge(f) { return H * (0.07 + 0.34 * Math.pow(f / top, 1.15)); }
    function at(arr, t) { var a = Math.max(0, Math.min(n - 1, Math.floor(t))), b = Math.min(n - 1, a + 1), u = Math.max(0, Math.min(1, t - a)); u = u * u * (3 - 2 * u); return [arr[a], arr[b], u]; }
    x.save(); x.beginPath(); x.rect(X0, Y0, W, H); x.clip();
    var bg = x.createLinearGradient(0, Y0, 0, Y0 + H); bg.addColorStop(0, '#060A1C'); bg.addColorStop(0.7, '#0C1432'); bg.addColorStop(1, '#131D45');
    x.fillStyle = bg; x.fillRect(X0, Y0, W, H);
    var step = o.step || 1, navy = L('#0E1734');
    for (var px = 0; px < W; px += step) {
      var t = (px + step / 2) / sw - 0.5, hc = at(sc, t), cc = at(sl, t);
      var rh = ridge(hc[0] + (hc[1] - hc[0]) * hc[2]), col = M(cc[0], cc[1], cc[2]), yT = Y0 + H - rh;
      var hx = HX(col), deep = HX(M(col, navy, 0.72));
      var g = x.createLinearGradient(0, yT - H * 0.3, 0, Y0 + H);
      g.addColorStop(0, hexA(hx, 0)); g.addColorStop(0.3 * H / (rh + 0.3 * H) * 0.6, hexA(hx, 0.05)); g.addColorStop(0.3 * H / (rh + 0.3 * H), hexA(hx, 0.3));
      g.addColorStop(Math.min(0.999, 0.3 * H / (rh + 0.3 * H) + 0.004), hx); g.addColorStop(1, deep);
      x.fillStyle = g; x.fillRect(X0 + px, yT - H * 0.3, step, H * 0.3 + 1); x.fillRect(X0 + px, yT, step + 0.6, rh);
    }
    /* quiet hours of focus: an ember line along the ground */
    days.forEach(function (d, a) { if (!d || !d.focus) return; x.fillStyle = 'rgba(247,147,78,' + (0.18 + 0.5 * Math.min(1, d.focus / 120)).toFixed(2) + ')'; x.fillRect(X0 + a * sw, Y0 + H - Math.max(2, H * 0.014), sw + 0.4, Math.max(2, H * 0.014)); });
    /* stars: one for every light, in the sky above that night */
    var r0 = Math.max(0.6, Math.min(2.2, H / 200)) * (o.k || 1);
    days.forEach(function (d, a) {
      if (!d) return; var ns = cnt[a]; if (!ns) return;
      var yTop = Y0 + H * 0.06, yBot = Y0 + H - ridge(sc[a]) - H * 0.07, span = Math.max(4, yBot - yTop), warm = d.feel === 'bright';
      for (j = 0; j < ns; j++) {
        var h1 = SL.hash(keys[a] + 's' + j), h2 = SL.hash(keys[a] + 'y' + j), big = h1 % 29 === 0;
        var sx = X0 + (a + 0.5) * sw + ((h1 % 1000) / 1000 - 0.5) * sw * 2.4, sy = yBot - Math.pow((h2 % 1000) / 1000, 1.6) * span, rr = r0 * (big ? 1.5 : 0.5 + (h2 % 7) / 16);
        if (big) { x.globalAlpha = 0.1; x.fillStyle = warm ? '#F9C77E' : '#DCE4F7'; x.beginPath(); x.arc(sx, sy, rr * 2.6, 0, 6.283); x.fill(); }
        x.globalAlpha = big ? 1 : 0.35 + (h1 % 50) / 100; x.fillStyle = warm ? '#FFE9BF' : '#F4F1E8'; x.beginPath(); x.arc(sx, sy, rr, 0, 6.283); x.fill();
      }
      x.globalAlpha = 1;
      if (d.overcast) { var cy = Y0 + H - ridge(sc[a]) - H * 0.035; x.fillStyle = 'rgba(214,222,238,.5)'; x.fillRect(X0 + a * sw - sw * 0.6, cy, sw * 2.2, Math.max(1.25, H * 0.008)); }
    });
    /* months: a hairline of night between them */
    keys.forEach(function (k, a) { if (a && k.slice(8) === '01') { x.fillStyle = 'rgba(6,10,28,.7)'; x.fillRect(X0 + a * sw - Math.max(0.5, sw * 0.12), Y0, Math.max(1, sw * 0.24), H); } });
    x.restore();
  };
  function hexA(hx, a) { return 'rgba(' + parseInt(hx.slice(1, 3), 16) + ',' + parseInt(hx.slice(3, 5), 16) + ',' + parseInt(hx.slice(5, 7), 16) + ',' + a + ')'; }
  St.year = function (c) {
    var W = c.clientWidth, two = W < 560, rowH = two ? 132 : Math.round(Math.min(300, Math.max(220, W * 0.26))), H = two ? rowH * 2 + 34 : rowH + 18; c.style.height = H + 'px';
    var x = setup(c, W, H), keys = St.yearDays();
    x.clearRect(0, 0, W, H);
    var rows = two ? [keys.slice(0, 183), keys.slice(183)] : [keys];
    c._rows = [];
    rows.forEach(function (ks, ri) {
      var y0 = ri * (rowH + 17);
      St.yearDraw(x, 0, y0, W, rowH, ks);
      c._rows.push({ y0: y0, h: rowH, keys: ks });
      x.font = '700 10px Manrope, sans-serif'; x.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--ink-2') || '#4A5477'; x.textAlign = 'left';
      ks.forEach(function (k, i) { if (k.slice(8) === '01' || (i === 0 && +k.slice(8) < 20)) x.fillText(SL.MN[+k.slice(5, 7) - 1].slice(0, two || W < 760 ? 1 : 3), i * W / ks.length + 2, y0 + rowH + 13); });
    });
  };
  St.yearAt = function (c, cx, cy) {
    var r = c.getBoundingClientRect(), y = cy - r.top, x = cx - r.left, row = null;
    (c._rows || []).forEach(function (R) { if (y >= R.y0 - 6 && y <= R.y0 + R.h + 16) row = R; });
    if (!row) row = (c._rows || [])[0]; if (!row) return null;
    var i = SL.clamp(Math.floor(x / r.width * row.keys.length), 0, row.keys.length - 1);
    return { key: row.keys[i], x: (i + 0.5) * r.width / row.keys.length, y0: row.y0, h: row.h };
  };
  St.totals = function (keys) {
    var o = { lights: 0, focus: 0, notes: 0, nights: 0 };
    keys.forEach(function (k) { var d = SL.doc.days[k]; if (!d) return; var n = (d.stars || []).length; o.lights += n; o.focus += d.focus || 0; if (d.note && d.note.trim()) o.notes++; if (n || d.feel || d.note) o.nights++; });
    return o;
  };
  /* the poster: 2160 × 2700 PNG */
  St.poster = function () {
    var c = document.createElement('canvas'); c.width = 2160; c.height = 2700;
    var x = c.getContext('2d'), keys = St.yearDays(), tot = St.totals(keys);
    var g = x.createLinearGradient(0, 0, 0, 2700); g.addColorStop(0, '#070C1F'); g.addColorStop(0.62, '#0E1734'); g.addColorStop(1, '#1A2752');
    x.fillStyle = g; x.fillRect(0, 0, 2160, 2700);
    x.fillStyle = '#F1ECE0'; x.textAlign = 'left';
    x.font = 'italic 400 150px Fraunces, Georgia, serif'; x.fillText(SL.t('poster.title'), 160, 420);
    x.font = '500 46px Manrope, sans-serif'; x.globalAlpha = 0.8;
    x.fillText(SL.monthDay(keys[0]) + ', ' + keys[0].slice(0, 4) + ' to ' + SL.monthDay(keys[364]) + ', ' + keys[364].slice(0, 4), 164, 520); x.globalAlpha = 1;
    var rows = [keys.slice(0, 122), keys.slice(122, 244), keys.slice(244)], y = 700;
    rows.forEach(function (ks) {
      St.yearDraw(x, 160, y, 1840, 430, ks);
      x.font = '700 30px Manrope, sans-serif'; x.fillStyle = '#B4B9CF';
      ks.forEach(function (k, i) { if (k.slice(8) === '01') x.fillText(SL.MN[+k.slice(5, 7) - 1].slice(0, 3).toUpperCase(), 160 + i * 1840 / ks.length, y + 478); });
      y += 540;
    });
    x.fillStyle = '#F1ECE0'; x.font = '400 62px Fraunces, Georgia, serif';
    x.fillText(SL.t('poster.totals', { lights: tot.lights.toLocaleString('en-US'), hours: Math.round(tot.focus / 60), nights: tot.notes }), 160, 2420);
    x.font = '600 40px Manrope, sans-serif'; x.globalAlpha = 0.85; x.fillText('Still Light', 160, 2560);
    var w1 = x.measureText('Still Light').width; x.globalAlpha = 0.6; x.font = '500 40px Manrope, sans-serif'; x.fillText('  ·  digitalpaperZey', 160 + w1, 2560); x.globalAlpha = 1;
    x.fillStyle = '#F7934E'; x.beginPath(); x.arc(1900, 2540, 60, Math.PI, 0); x.fill(); x.fillRect(1800, 2540, 200, 3);
    return c;
  };
})();
