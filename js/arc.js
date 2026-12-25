/* Still Light · arc: the SVG arc, marks, the sun as a slider, scrub, drag, sparks. */
(function () {
  'use strict';
  var SL = window.SL, h = SL.h, t = SL.t, $ = SL.$;
  var G = null, A = SL.arc = {};

  A.geom = function () {
    var sky = $('#sky'), W = sky.clientWidth, H = sky.clientHeight, g;
    if (!W || !H) return G;
    var rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
    var sat = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sat')) || 0;
    if (window.innerWidth >= 1100) {
      var hy = Math.round(H * 0.72), rx = W / 2 - 48;
      g = { W: W, H: H, cx: W / 2, hy: hy, rx: rx, ry: Math.max(120, Math.min(rx * 0.95, hy - 19 * rem - sat)), hx0: 32, hx1: W - 32, mode: 'desk' };
    } else if (window.innerWidth >= 768) {
      var hy2 = H - 52, rx2 = Math.min(W * 0.29, 300);
      g = { W: W, H: H, cx: W * 0.67, hy: hy2, rx: rx2, ry: Math.max(90, Math.min(hy2 - 5.5 * rem - sat, rx2 * 0.9)), hx0: W * 0.67 - rx2 - 28, hx1: W * 0.67 + rx2 + 28, mode: 'tab' };
    } else {
      var hy3 = H - 48, rx3 = W / 2 - 24;
      g = { W: W, H: H, cx: W / 2, hy: hy3, rx: rx3, ry: Math.max(84, Math.min(150, hy3 - 11.6 * rem - sat)), hx0: 24, hx1: W - 24, mode: 'phone' };
    }
    G = g; return g;
  };
  A.pt = function (p) { return { x: G.cx - G.rx * Math.cos(Math.PI * p), y: G.hy - G.ry * Math.sin(Math.PI * p) }; };
  /* p for a pointer position in sky coordinates; null when far from the arc */
  A.pAt = function (x, y, loose) {
    if (!G) return null;
    if (!loose && (y > G.hy + 30 || x < G.cx - G.rx - 28 || x > G.cx + G.rx + 28)) return null;
    return Math.acos(SL.clamp((G.cx - x) / G.rx, -1, 1)) / Math.PI;
  };
  function seg(p0, p1) { var a = A.pt(p0), b = A.pt(p1); return 'M' + a.x.toFixed(1) + ' ' + a.y.toFixed(1) + 'A' + G.rx + ' ' + G.ry + ' 0 0 1 ' + b.x.toFixed(1) + ' ' + b.y.toFixed(1); }
  /* where a clock time sits: on the arc, or on the dotted tails below the horizon */
  A.pp = function (at) {
    var off = SL.offOf(at), span = SL.spanMin(), p = off / span;
    if (p > 1) return 1 + 0.022 + 0.07 * SL.clamp((off - span) / Math.max(60, 1260 - span), 0, 1);
    if (p < 0) return -0.022 - 0.07 * SL.clamp(-off / 180, 0, 1);
    return p;
  };
  A.viewKey = function () { return SL.addDays(SL.today(), SL.state.viewDay); };

  A.render = function () {
    var svg = $('#arc'); if (!svg || !SL.doc) return;
    if (!A.geom()) return;
    var g = G, pn = SL.pNow(), ps = SL.state.scrubP != null ? SL.state.scrubP : pn, span = SL.spanMin(), start = SL.startMin();
    var vk = A.viewKey(), things = SL.thingsOn(vk).filter(function (x) { return x.at; }), isToday = SL.state.viewDay === 0;
    var out = [];
    out.push(h`<line class="hz" x1="${g.hx0}" y1="${g.hy}" x2="${g.hx1}" y2="${g.hy}"/>`);
    out.push(h`<path class="a-line" d="${seg(0, 1)}"/>`);
    if (isToday && ps > 0.004) out.push(h`<path class="a-done" d="${seg(0, Math.min(1, ps))}"/>`);
    out.push(h`<path class="a-tail" d="${seg(1.012, 1.1)}"/><path class="a-tail" d="${seg(-0.1, -0.012)}"/>`);
    /* hour ticks every 3 hours */
    var first = Math.ceil(start / 60), n = 0;
    for (var hr = first; hr * 60 <= start + span + 0.5; hr++) {
      if ((hr - first) % 3) continue;
      var tp = (hr * 60 - start) / span, a = A.pt(tp), nx = (a.x - g.cx) / g.rx, ny = (a.y - g.hy) / g.ry, l = Math.sqrt(nx * nx + ny * ny) || 1;
      var ux = nx / l, uy = ny / l;
      out.push(h`<line class="tick" x1="${(a.x - ux * 3).toFixed(1)}" y1="${(a.y - uy * 3).toFixed(1)}" x2="${(a.x + ux * 3).toFixed(1)}" y2="${(a.y + uy * 3).toFixed(1)}"/>`);
      var lab = hr % 12 || 12, lx = SL.clamp(a.x, g.hx0 + 4, g.hx1 - 4);
      if (n++ < 9) out.push(h`<text class="tk" x="${lx.toFixed(1)}" y="${g.hy + 17}" text-anchor="middle">${lab}</text>`);
    }
    /* rhythm circles on the horizon */
    if (!SL.doc.settings.hidden.rhythms && isToday) {
      var rs = SL.rhythmsOn(vk), dd = SL.dayPeek(vk).rhythms || {};
      [['morning', .08], ['midday', .5], ['evening', .96]].forEach(function (pr) {
        var mine = rs.filter(function (r) { return r.part === pr[0]; }); if (!mine.length) return;
        var all = mine.every(function (r) { return dd[r.id]; });
        out.push(h`<circle class="rh ${all ? 'on' : ''}" cx="${(g.cx - g.rx + 2 * g.rx * pr[1]).toFixed(1)}" cy="${g.hy}" r="3"/>`);
      });
    }
    /* bills due that day: squares on the horizon */
    if (!SL.doc.settings.hidden.money) SL.billsOn(vk).forEach(function (b, i) {
      var x = g.cx - g.rx + 2 * g.rx * 0.26 + i * 13;
      out.push(h`<rect class="bill ${b.paid && b.paid[vk] ? 'paid' : ''}" x="${(x - 3).toFixed(1)}" y="${g.hy - 3}" width="6" height="6"><title>${b.name}</title></rect>`);
    });
    /* hold area */
    out.push(h`<path class="hold" id="arc-hold" d="${seg(0, 1)}"/>`);
    /* blocks and marks */
    var nowOff = SL.state.scrubP != null && !SL.state.rising ? SL.state.scrubP * SL.spanMin() : SL.minsSinceStart(), next = null, sel = SL.state.sel;
    things.forEach(function (x) {
      var off = SL.offOf(x.at);
      if (!x.done && next == null && (!isToday || off + (x.mins || 0) >= nowOff)) next = x.id;
      if (x.mins && off < span && off + x.mins > 0) {
        out.push(h`<path class="blk ${x.done ? 'done' : ''}" d="${seg(Math.max(0, off / span), Math.min(1, (off + x.mins) / span))}"/>`);
      }
    });
    things.forEach(function (x) {
      var pp = A.pp(x.at), a = A.pt(pp), lamp = pp > 1 || pp < 0;
      out.push(h`<circle class="mk ${x.done ? 'done' : ''} ${lamp ? 'lamp' : ''} ${sel === x.id ? 'sel' : ''}" cx="${a.x.toFixed(1)}" cy="${a.y.toFixed(1)}" r="${lamp ? 3 : 3.5}"/>`);
    });
    things.forEach(function (x) {
      if (x.id !== sel && !(x.id === next && !sel)) return;
      var pp = A.pp(x.at), a = A.pt(pp);
      var dx = g.cx - a.x, dy = g.hy - 10 - a.y, l = Math.sqrt(dx * dx + dy * dy) || 1, sp = A.pt(SL.clamp(SL.state.scrubP != null ? SL.state.scrubP : SL.pNow(), 0, 1)), near = Math.abs(sp.x - a.x) < 44 && Math.abs(sp.y - a.y) < 44 ? 30 : 13, lx = a.x + dx / l * near, ly = a.y + dy / l * near + 5;
      var anchor = a.x < g.cx - g.rx * 0.25 ? 'start' : a.x > g.cx + g.rx * 0.25 ? 'end' : 'middle';
      if (pp > 1 || pp < 0) { ly = a.y - 12; lx = a.x; anchor = pp > 1 ? 'end' : 'start'; }
      if (ly > g.hy - 26 && pp >= 0 && pp <= 1) ly = g.hy - 26;
      var ttl = x.title.length > 26 ? x.title.slice(0, 25) + '…' : x.title;
      out.push(h`<text class="lbl" x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="${anchor}">${ttl}</text><text class="lbl" opacity=".8" x="${lx.toFixed(1)}" y="${(ly + 16).toFixed(1)}" text-anchor="${anchor}">${SL.fmtTime(x.at)}</text>`);
    });
    things.forEach(function (x) {
      var a = A.pt(A.pp(x.at));
      out.push(h`<circle class="hit" data-mark="${x.id}" cx="${a.x.toFixed(1)}" cy="${a.y.toFixed(1)}" r="15" style="touch-action:none" tabindex="-1"><title>${x.title}, ${SL.fmtTime(x.at)}</title></circle>`);
    });
    out.push(h`<circle id="arc-prev" r="5" fill="none" stroke="var(--ink-mid)" stroke-width="1.5" style="display:none"/>`);
    svg.setAttribute('viewBox', '0 0 ' + g.W + ' ' + g.H);
    svg.innerHTML = out.map(function (x) { return x.s; }).join('');
    A.sun();
  };
  /* sun, moon, cast shadow: cheap, runs on every scrub frame */
  A.sun = function () {
    if (!G) return;
    var g = G, pn = SL.pNow(), p = SL.state.scrubP != null ? SL.state.scrubP : pn, sun = $('#sun');
    var a = A.pt(SL.clamp(p, 0, 1)), under = p < -0.001 || p > 1.001;
    sun.style.transform = 'translate3d(' + a.x.toFixed(1) + 'px,' + a.y.toFixed(1) + 'px,0)';
    sun.classList.toggle('under', under);
    var mins = Math.round(SL.clamp(p, 0, 1) * SL.spanMin());
    sun.setAttribute('aria-valuemin', 0); sun.setAttribute('aria-valuemax', SL.spanMin()); sun.setAttribute('aria-valuenow', mins);
    sun.setAttribute('aria-valuetext', under ? SL.lightLeftShort() : t('sun.value', { time: SL.fmtTime(SL.clockOfP(SL.clamp(p, 0, 1))), left: SL.fmtDur((1 - SL.clamp(p, 0, 1)) * SL.spanMin()) }));
    var moon = $('.moon');
    if (moon) {
      var night = under && SL.skyNow && SL.skyNow.ink === 'night';
      moon.classList.toggle('on', !!night);
      if (night) {
        var rs = SL.rhythmsOn(SL.today()), dd = SL.dayPeek(SL.today()).rhythms || {}, nd = rs.filter(function (r) { return dd[r.id]; }).length;
        var f = rs.length ? nd / rs.length : 0.5;
        moon.style.left = (g.mode === 'tab' ? g.cx + g.rx * 0.5 : g.W * 0.8) + 'px'; moon.style.top = (g.mode === 'desk' ? g.hy - g.ry * 0.9 : g.mode === 'tab' ? g.hy - g.ry * 0.82 : Math.max(96, g.hy - g.ry - 26)) + 'px';
        moon.innerHTML = SL.moonSvg(f, '#EDE6D6', true);
      }
    }
    var sh = $('.dayword .shadow');
    if (sh) {
      var vis = p >= 0 && p <= 1;
      sh.style.opacity = vis ? '' : 0;
      if (vis) sh.style.transform = 'skewX(' + ((0.5 - p) * 64).toFixed(1) + 'deg) scaleY(' + (-(0.35 + 1.4 * (1 - Math.sin(Math.PI * p)))).toFixed(2) + ')';
    }
  };
  /* the moon drawing, used by rhythms too. f = lit fraction 0..1 */
  /* a moon: a dark disc, the lit part in warm moonlight, a soft halo that grows with the light */
  SL.moonSvg = function (f, col, glow) {
    f = SL.clamp(f, 0, 1);
    var r = 9, cx = 11, cy = 11, k = Math.abs(1 - 2 * f) * r, lit = '', c = col ? ' style="fill:' + col + '"' : '';
    if (f >= 0.999) lit = '<circle cx="11" cy="11" r="' + r + '" class="moon-lit"' + c + '/>';
    else if (f > 0.001) lit = '<path class="moon-lit"' + c + ' d="M' + cx + ' ' + (cy - r) + 'A' + r + ' ' + r + ' 0 0 1 ' + cx + ' ' + (cy + r) + 'A' + k.toFixed(2) + ' ' + r + ' 0 0 ' + (f < 0.5 ? 0 : 1) + ' ' + cx + ' ' + (cy - r) + 'Z"/>';
    if (col) return '<svg viewBox="0 0 22 22" aria-hidden="true">' + (glow ? '<circle cx="11" cy="11" r="10.5" fill="' + col + '" opacity=".12"/>' : '') + lit + '<circle cx="11" cy="11" r="' + r + '" fill="none" stroke="' + col + '" stroke-width="1.25" opacity=".7"/></svg>';
    return '<svg viewBox="0 0 22 22" aria-hidden="true"><circle class="moon-glow" cx="11" cy="11" r="' + (9.5 + 3.5 * f).toFixed(1) + '" opacity="' + (0.06 + 0.22 * f).toFixed(2) + '"/><circle class="moon-dark" cx="11" cy="11" r="' + r + '"/>' + lit + '<circle class="moon-out" cx="11" cy="11" r="' + r + '"/></svg>';
  };
  A.preview = function (p) {
    var c = $('#arc-prev'); if (!c) return;
    if (p == null) { c.style.display = 'none'; return; }
    var a = A.pt(p); c.setAttribute('cx', a.x); c.setAttribute('cy', a.y); c.style.display = '';
  };

  /* ---------- scrub: hold the sun, move the day ---------- */
  var raf = null;
  function setScrub(p) {
    SL.state.scrubP = p; $('#sky').classList.add('live');
    var s = SL.sky.at(p, { appearance: SL.doc.settings.appearance });
    SL.skyNow = s; SL.sky.paint(document.documentElement, s);
    document.documentElement.dataset.ink = s.ink; document.documentElement.dataset.overcast = '0';
    document.documentElement.style.setProperty('--shx', Math.round(-Math.cos(Math.PI * p) * 10) + 'px');
    A.sun(); var d = $('#arc .a-done'); if (d) d.setAttribute('d', seg(0, Math.max(0.004, p)));
    if (SL.skyText) SL.skyText();
    if (SL.scrubList) SL.scrubList(p);
  }
  A.release = function () {
    if (SL.state.scrubP == null) return;
    if (SL.q('scrub')) return;
    cancelAnimationFrame(raf);
    var from = SL.state.scrubP, to = SL.clamp(SL.pNow(), 0, 1);
    function done() { SL.state.scrubP = null; $('#sky').classList.remove('live'); if (SL.scrubList) SL.scrubList(null); SL.skyUpdate(); }
    if (SL.calm()) { done(); return; }
    var x = from, v = 0, last = performance.now();
    (function step(now) {
      var dt = Math.min(0.032, (now - last) / 1000); last = now;
      var f = -170 * (x - to) - 22 * v; v += f * dt; x += v * dt;
      if (Math.abs(x - to) < 0.0015 && Math.abs(v) < 0.01) { done(); return; }
      setScrub(SL.clamp(x, -0.02, 1.02));
      raf = requestAnimationFrame(step);
    })(last);
  };
  A.scrubTo = function (p) { cancelAnimationFrame(raf); setScrub(SL.clamp(p, 0, 1)); };

  A.bind = function () {
    var sky = $('#sky'), sun = $('#sun'), svg = $('#arc'), drag = null;
    function local(e) { var r = sky.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
    sun.addEventListener('pointerdown', function (e) {
      if (SL.state.viewDay !== 0) return;
      e.preventDefault(); sun.setPointerCapture(e.pointerId); drag = { id: e.pointerId, moved: false };
      if (!SL.doc.settings.hints.sun) { SL.doc.settings.hints.sun = 1; SL.save(); }
    });
    sun.addEventListener('pointermove', function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      var l = local(e), p = A.pAt(l.x, l.y, true); drag.moved = true; A.scrubTo(p);
    });
    function up(e) { if (!drag || e.pointerId !== drag.id) return; drag = null; if (document.activeElement !== sun || !SL._kbScrub) A.release(); }
    sun.addEventListener('pointerup', up); sun.addEventListener('pointercancel', up);
    sun.addEventListener('keydown', function (e) {
      var span = SL.spanMin(), cur = SL.state.scrubP != null ? SL.state.scrubP : SL.clamp(SL.pNow(), 0, 1), step = 0;
      if (e.key === 'ArrowRight' || e.key === 'ArrowUp') step = 15; else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') step = -15;
      else if (e.key === 'PageUp') step = 60; else if (e.key === 'PageDown') step = -60;
      else if (e.key === 'Home') { e.preventDefault(); SL._kbScrub = false; A.release(); return; }
      else return;
      e.preventDefault(); SL._kbScrub = true;
      var m = Math.round(cur * span / 15) * 15 + step; A.scrubTo(m / span);
    });
    sun.addEventListener('blur', function () { if (SL._kbScrub) { SL._kbScrub = false; A.release(); } });

    /* marks: tap to select, drag along the arc to change the time, drop below the horizon to clear it */
    var md = null, hold = null;
    svg.addEventListener('pointerdown', function (e) {
      var hit = e.target.closest('[data-mark]');
      if (hit) {
        e.preventDefault(); try { svg.setPointerCapture(e.pointerId); } catch (x) { }
        md = { id: hit.dataset.mark, pid: e.pointerId, x: e.clientX, y: e.clientY, moved: false }; return;
      }
      if (e.target.id === 'arc-hold') {
        var l = local(e), sx = e.clientX, sy = e.clientY, pid = e.pointerId;
        clearTimeout(hold && hold.t);
        hold = { pid: pid, sx: sx, sy: sy, t: setTimeout(function () {
          var p = A.pAt(l.x, l.y, true); hold = { pid: pid, fired: true, sx: sx, sy: sy };
          if (navigator.vibrate && SL.doc.settings.haptics) { try { navigator.vibrate(8); } catch (x) { } }
          SL.capture.open({ at: SL.toHM(Math.round(SL.clockOfP(p) / 15) * 15), day: A.viewKey() });
        }, 450) };
      }
    });
    svg.addEventListener('pointermove', function (e) {
      if (hold && !hold.fired && e.pointerId === hold.pid && (Math.abs(e.clientX - hold.sx) > 8 || Math.abs(e.clientY - hold.sy) > 8)) { clearTimeout(hold.t); hold = null; }
      if (!md || e.pointerId !== md.pid) return;
      if (!md.moved && Math.abs(e.clientX - md.x) < 6 && Math.abs(e.clientY - md.y) < 6) return;
      md.moved = true; SL._dragging = true;
      var l = local(e), off = l.y > G.hy + 34;
      md.p = off ? null : A.pAt(l.x, l.y, true);
      A.preview(md.p);
      var gh = $('.ghost'); if (!gh) { gh = document.createElement('div'); gh.className = 'ghost'; document.body.appendChild(gh); }
      gh.textContent = md.p == null ? t('arc.notime') : SL.fmtTime(Math.round(SL.clockOfP(md.p) / 15) * 15);
      gh.style.transform = 'translate(' + e.clientX + 'px,' + e.clientY + 'px) translate(-50%, -160%)';
    });
    function mup(e) {
      if (hold && e.pointerId === hold.pid) { if (hold.fired) { SL._swallowClick = true; setTimeout(function () { SL._swallowClick = false; }, 350); } clearTimeout(hold.t); hold = null; }
      if (!md || e.pointerId !== md.pid) return;
      var m = md; md = null; SL._dragging = false; var gh = $('.ghost'); if (gh) gh.remove(); A.preview(null);
      var th = SL.thing(m.id); if (!th) return;
      if (!m.moved) { SL.state.sel = SL.state.sel === m.id ? null : m.id; A.render(); if (SL.state.sel) { SL.say(th.title + ', ' + SL.fmtTime(th.at)); if (SL.showRow) SL.showRow(m.id); } return; }
      if (e.type === 'pointercancel') { SL.render(); return; }
      if (m.p == null) SL.withUndo(t('toast.untimed'), function () { th = SL.realize(th); th.at = null; });
      else { var c = SL.toHM(Math.round(SL.clockOfP(m.p) / 15) * 15); SL.withUndo(t('toast.placed', { time: SL.fmtTime(c) }), function () { th = SL.realize(th); th.at = c; }); }
    }
    svg.addEventListener('pointerup', mup); svg.addEventListener('pointercancel', mup);
    svg.addEventListener('contextmenu', function (e) { e.preventDefault(); });

    /* sky: swipe sideways for other days, pull down for overcast (touch) */
    var sw = null;
    sky.addEventListener('touchstart', function (e) {
      if (e.touches.length !== 1 || e.target.closest('#sun, [data-mark], button, #arc-hold')) { sw = null; return; }
      sw = { x: e.touches[0].clientX, y: e.touches[0].clientY, pull: false };
    }, { passive: true });
    sky.addEventListener('touchmove', function (e) {
      if (!sw) return;
      var dx = e.touches[0].clientX - sw.x, dy = e.touches[0].clientY - sw.y;
      if (!sw.pull && dy > 10 && Math.abs(dy) > Math.abs(dx) && window.scrollY <= 0) sw.pull = true;
      if (sw.pull) { if (e.cancelable) e.preventDefault(); sw.dy = dy; sky.style.transform = 'translateY(' + Math.min(28, dy * 0.25) + 'px)'; }
      sw.dx = dx;
    }, { passive: false });
    sky.addEventListener('touchend', function () {
      if (!sw) return; var s = sw; sw = null; sky.style.transform = '';
      if (s.pull) { if (s.dy > 72) SL.acts.overcast(); return; }
      if (Math.abs(s.dx || 0) > 64 && SL.route.place === 'today') { if (s.dx < 0) SL.acts.dayNext(); else SL.acts.dayPrev(); }
    });
    var rz; window.addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(function () { SL.setSkyH(); SL.render(); }, 80); });
  };

  /* a small light that flies from one point to another */
  SL.spark = function (from, to, o) {
    o = o || {};
    if (SL.calm()) { if (o.done) o.done(); return; }
    var el = document.createElement('div'); el.className = 'spark ' + (o.cls || ''); document.body.appendChild(el);
    var mx = (from.x + to.x) / 2 + (o.bend || 0), my = Math.min(from.y, to.y) - (o.lift == null ? 40 : o.lift);
    var kf = [], N = 14;
    for (var i = 0; i <= N; i++) { var u = i / N, x = (1 - u) * (1 - u) * from.x + 2 * (1 - u) * u * mx + u * u * to.x, y = (1 - u) * (1 - u) * from.y + 2 * (1 - u) * u * my + u * u * to.y; kf.push({ transform: 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) scale(' + (o.grow ? 1 + u * 0.2 : 1) + ')', opacity: i === 0 ? 0 : (i === N ? (o.fade ? 0 : 1) : 1) }); }
    var an = el.animate(kf, { duration: o.ms || 700, delay: o.delay || 0, easing: 'cubic-bezier(.3,.1,.2,1)', fill: 'both' });
    an.onfinish = function () { el.remove(); if (o.done) o.done(); };
  };
})();
