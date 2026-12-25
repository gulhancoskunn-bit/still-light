/* Still Light · sound: a few synthesised notes. No files. */
(function () {
  'use strict';
  var SL = window.SL, ctx = null;
  var PENTA = [392, 440, 523.25, 587.33, 659.25];
  function ac() {
    if (ctx) return ctx;
    var C = window.AudioContext || window.webkitAudioContext; if (!C) return null;
    try { ctx = new C(); } catch (e) { ctx = null; }
    return ctx;
  }
  function tone(f0, f1, dur, gain, type, when) {
    var c = ac(); if (!c) return;
    var t = c.currentTime + (when || 0), o = c.createOscillator(), g = c.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(f0, t); if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur * 0.6);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + dur + 0.05);
  }
  SL.sound = {
    play: function (name) {
      if (!SL.doc || !SL.doc.settings.sound || SL.still) return;
      var c = ac(); if (!c) return;
      if (c.state === 'suspended') { try { c.resume(); } catch (e) { } }
      if (name === 'tick') {
        var p = SL.clamp(SL.pNow(), 0, 0.999), f = PENTA[Math.floor(p * PENTA.length)] * 2;
        tone(f, f * 1.335, 0.16, 0.06, 'sine'); tone(f * 2, f * 2, 0.09, 0.012, 'triangle');
      } else if (name === 'capture') tone(523.25, 523.25, 0.11, 0.05, 'triangle');
      else if (name === 'end') { tone(392, 392, 1.9, 0.08, 'sine'); tone(587.33, 587.33, 1.9, 0.06, 'sine', 0.18); tone(784, 784, 1.6, 0.012, 'triangle', 0.18); }
      else if (name === 'overcast') {
        var len = 0.7, buf = c.createBuffer(1, c.sampleRate * len, c.sampleRate), d = buf.getChannelData(0);
        for (var i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1);
        var src = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime;
        src.buffer = buf; fl.type = 'lowpass'; fl.frequency.setValueAtTime(300, t); fl.frequency.linearRampToValueAtTime(900, t + len * 0.5); fl.frequency.linearRampToValueAtTime(250, t + len);
        g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.03, t + len * 0.45); g.gain.linearRampToValueAtTime(0.0001, t + len);
        src.connect(fl); fl.connect(g); g.connect(c.destination); src.start(t);
      }
    }
  };
})();
