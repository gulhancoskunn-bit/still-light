/* Still Light · sky: keyframes, OKLab mixing, p → colours, ink choice, grain. */
(function () {
  'use strict';
  var SL = window.SL = window.SL || {};
  var NAVY = '#131F44', PAPER = '#F6F3EC', NIGHT_INK = '#F1ECE0';

  function hex2rgb(h) { h = h.replace('#', ''); return [parseInt(h.substr(0, 2), 16), parseInt(h.substr(2, 2), 16), parseInt(h.substr(4, 2), 16)]; }
  function lin(c) { c /= 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }
  function unlin(c) { c = c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055; return Math.round(Math.min(1, Math.max(0, c)) * 255); }
  function toLab(hex) {
    var c = hex2rgb(hex), r = lin(c[0]), g = lin(c[1]), b = lin(c[2]);
    var l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b),
      m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b),
      s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    return [0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s, 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s];
  }
  function toHex(L) {
    var l = Math.pow(L[0] + 0.3963377774 * L[1] + 0.2158037573 * L[2], 3),
      m = Math.pow(L[0] - 0.1055613458 * L[1] - 0.0638541728 * L[2], 3),
      s = Math.pow(L[0] - 0.0894841775 * L[1] - 1.2914855480 * L[2], 3);
    var r = unlin(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
      g = unlin(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
      b = unlin(-0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s);
    return '#' + [r, g, b].map(function (v) { return (v < 16 ? '0' : '') + v.toString(16); }).join('').toUpperCase();
  }
  function mix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  function lum(hex) { var c = hex2rgb(hex); return 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]); }
  function contrast(a, b) { var x = lum(a), y = lum(b); if (x < y) { var t = x; x = y; y = t; } return (x + 0.05) / (y + 0.05); }

  var KEYS = [
    [-0.10, '#070C1F', '#0E1734', '#1A2752', '#EDE6D6', '#4A5683'],
    [-0.03, '#151E45', '#4B426F', '#E99A68', '#F7934E', '#F0803C'],
    [-0.008, '#34366F', '#9A5F80', '#F2A06E', '#F7934E', '#F28A4C'],
    [0.006, '#C4CEE6', '#F1CBC8', '#F8B187', '#F7934E', '#F9A86C'],
    [0.04, '#D3DEE9', '#F4DCC8', '#F9BC8E', '#F7934E', '#F9B27A'],
    [0.20, '#D2E1EE', '#E8EEEE', '#F8ECDA', '#F9A55F', '#FBD3A8'],
    [0.50, '#DAE6EE', '#EEF0EA', '#F6F3EC', '#F9B36E', '#FCE3C2'],
    [0.72, '#DEE4E6', '#F3EAD9', '#F8E2C2', '#F7A35C', '#FAD0A0'],
    [0.88, '#EADAD0', '#F7CFA4', '#F7934E', '#F0803C', '#F7934E'],
    [0.935, '#DCC6CE', '#F5B892', '#F38B49', '#EE7A34', '#F7934E'],
    [0.953, '#363770', '#96597A', '#EF7F3D', '#E8702C', '#F0803C'],
    [0.97, '#2A2F63', '#7A4E74', '#F0803C', '#E8702C', '#F0803C'],
    [1.04, '#111A40', '#2B2C5E', '#8A4E5E', '#E8702C', '#6B4660'],
    [1.10, '#070C1F', '#0E1734', '#1A2752', '#EDE6D6', '#4A5683']
  ].map(function (k) { return { p: k[0], c: k.slice(1).map(toLab) }; });
  var DARK = toLab('#0E1734');

  function raw(p) {
    if (p <= KEYS[0].p) return KEYS[0].c;
    if (p >= KEYS[KEYS.length - 1].p) return KEYS[KEYS.length - 1].c;
    for (var i = 1; i < KEYS.length; i++) if (p <= KEYS[i].p) {
      var a = KEYS[i - 1], b = KEYS[i], t = (p - a.p) / (b.p - a.p);
      t = t * t * (3 - 2 * t);
      return a.c.map(function (c, j) { return mix(c, b.c[j], t); });
    }
    return KEYS[0].c;
  }
  /* pick the ink with the higher contrast; report whether small text needs a veil */
  function ink(bgHex) {
    var cd = contrast(NAVY, bgHex), cn = contrast(NIGHT_INK, bgHex);
    var night = cn > cd, c = night ? cn : cd, col = night ? NIGHT_INK : NAVY;
    var veil = c < 4.6, veilCol = null, vc = c;
    if (veil) { veilCol = toHex(mix(toLab(bgHex), toLab(night ? '#0B1230' : '#FBF8F1'), 0.78)); vc = contrast(col, veilCol); }
    return { night: night, color: col, contrast: c, veil: veil, veilColor: veilCol, veilContrast: vc };
  }
  /* opts: overcast, appearance ('follow'|'light'|'dark') */
  function at(p, opts) {
    opts = opts || {};
    var isNight = p < 0 || p > 1, q = p;
    if (opts.appearance === 'light') q = Math.min(0.88, Math.max(0.04, p));
    var c = raw(q);
    if (opts.appearance === 'light' && isNight) c = raw(0.5).map(function (x, i) { return i < 3 ? mix(x, toLab('#C9D2E0'), 0.45) : x; });
    if (opts.appearance === 'dark') c = c.map(function (x, i) { return i === 2 ? mix(x, DARK, 0.68) : i < 2 ? mix(x, DARK, 0.80) : x; });
    if (opts.overcast) c = c.map(function (x, i) {
      if (i > 2) return x;
      var L = x[0], tgt = L > 0.55 ? 0.80 : 0.24;
      return [L + (tgt - L) * 0.30, x[1] * 0.35, x[2] * 0.35];
    });
    /* never rest in the mid-tones where neither ink reads: step the band lighter or darker until one does */
    c = c.map(function (x, i) {
      if (i > 2) return x;
      var hex = toHex(x), cd = contrast(NAVY, hex), cn = contrast(NIGHT_INK, hex), n = 0, y = x.slice();
      if (Math.max(cd, cn) >= 4.6) return x;
      var dir = cn > cd ? -1 : 1;
      while (n++ < 40 && Math.max(contrast(NAVY, toHex(y)), contrast(NIGHT_INK, toHex(y))) < 4.6) y[0] += dir * 0.006;
      return y;
    });
    var top = toHex(c[0]), mid = toHex(c[1]), hor = toHex(c[2]);
    var it = ink(top), im = ink(mid), il = ink(hor);
    var mode = it.night ? 'night' : 'day';
    if (opts.appearance === 'light') mode = 'day'; if (opts.appearance === 'dark') mode = 'night';
    return {
      p: p, night: isNight, top: top, mid: mid, hor: hor, core: toHex(c[3]), glow: toHex(c[4]),
      ink: mode, inkTop: it, inkMid: im, inkLow: il
    };
  }
  SL.sky = { at: at, contrast: contrast, toLab: toLab, toHex: toHex, mix: mix, lum: lum, ink: ink, NAVY: NAVY, PAPER: PAPER };

  /* write the sky to CSS custom properties on an element */
  SL.sky.paint = function (el, s) {
    var st = el.style;
    st.setProperty('--top', s.top); st.setProperty('--mid', s.mid); st.setProperty('--hor', s.hor);
    st.setProperty('--core', s.core); st.setProperty('--glow', s.glow);
    st.setProperty('--ink-top', s.inkTop.color); st.setProperty('--ink-mid', s.inkMid.color); st.setProperty('--ink-low', s.inkLow.color);
    st.setProperty('--veil-top', s.inkTop.veil ? s.inkTop.veilColor : 'transparent');
    st.setProperty('--veil-mid', s.inkMid.veil ? s.inkMid.veilColor : 'transparent');
    st.setProperty('--veil-low', s.inkLow.veil ? s.inkLow.veilColor : 'transparent');
  };

  /* paper grain: one tile drawn once */
  SL.sky.grain = function () {
    try {
      var c = document.createElement('canvas'); c.width = c.height = 160;
      var x = c.getContext('2d'), d = x.createImageData(160, 160), r = SL.rand(7);
      for (var i = 0; i < d.data.length; i += 4) {
        var g = (r() + r() + r()) / 3, v = Math.round(128 + (g - 0.5) * 150);
        d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255;
      }
      x.putImageData(d, 0, 0);
      document.documentElement.style.setProperty('--grain', 'url(' + c.toDataURL('image/png') + ')');
    } catch (e) { /* no grain is fine */ }
  };
})();
