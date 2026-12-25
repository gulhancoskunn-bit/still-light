/* Still Light · service worker. Cache-first shell, refreshed in the background. Bump CACHE on every release. */
var CACHE = 'still-light-1.0.3';
var SHELL = ['./', 'index.html', 'manifest.webmanifest', 'css/tokens.css', 'css/app.css',
  'js/strings.js', 'js/core.js', 'data/lexicon.js', 'js/sky.js', 'js/ui.js', 'js/arc.js', 'js/stars.js', 'js/parser.js', 'js/sound.js',
  'js/today.js', 'js/focus.js', 'js/days.js', 'js/keep.js', 'js/money.js', 'js/extras.js', 'js/sample.js', 'js/app.js',
  'fonts/Fraunces-var.woff2', 'fonts/Fraunces-Italic-var.woff2', 'fonts/Manrope-var.woff2',
  'icons/favicon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png', 'icons/apple-touch-180.png'];
function fill(c, list) { return c.addAll(list.map(function (u) { return new Request(u, { cache: 'reload' }); })); }
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return fill(c, SHELL); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k.indexOf('still-light-') === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});
/* Self-healing: something else on this origin may clear our cache. If any shell file is missing, fetch the missing ones again, quietly. */
var healing = null, healedAt = 0;
function heal(force) {
  if (healing) return healing;
  if (!force && Date.now() - healedAt < 60000) return Promise.resolve(true);
  healing = caches.open(CACHE).then(function (c) {
    return Promise.all(SHELL.map(function (u) { return c.match(u, { ignoreSearch: true }).then(function (hit) { return hit ? null : u; }); })).then(function (miss) {
      miss = miss.filter(Boolean);
      if (!miss.length) return true;
      return Promise.all(miss.map(function (u) { return fill(c, [u]).catch(function () { }); })).then(function () { return true; });
    });
  }).catch(function () { return false; }).then(function (r) { healing = null; healedAt = Date.now(); return r; });
  return healing;
}
self.addEventListener('message', function (e) {
  if (e.data === 'skip') self.skipWaiting();
  if (e.data === 'heal') e.waitUntil(heal(true));
});
var INSHELL = {}; SHELL.forEach(function (u) { INSHELL[new URL(u, self.registration.scope).pathname] = 1; });
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== location.origin) return;
  if (url.pathname.indexOf(new URL(self.registration.scope).pathname) !== 0) return;
  if (url.pathname.indexOf('/tests/') >= 0 || /\/sw\.js$/.test(url.pathname)) return;
  if (req.mode === 'navigate') e.waitUntil(heal(false));
  e.respondWith(caches.open(CACHE).then(function (c) {
    var key = req.mode === 'navigate' ? 'index.html' : req;
    return c.match(key, { ignoreSearch: true }).then(function (hit) {
      if (hit) return hit;
      return fetch(req).then(function (res) {
        if (res && res.ok && res.type === 'basic' && (req.mode === 'navigate' || INSHELL[url.pathname])) { var copy = res.clone(); c.put(req.mode === 'navigate' ? 'index.html' : url.pathname, copy).catch(function () { }); }
        return res;
      }).catch(function () { return c.match('index.html'); });
    });
  }));
});
