/* EduPath service worker: network first, cached copy when offline (helps slow / patchy connections). */
var CACHE = "edupath-v1";
var FILES = ["index.html","scholarships.html","scholarship.html","guidance.html","resources.html","about.html","contact.html","account.html","admin.html","privacy.html","terms.html",
  "css/style.css","js/config.js","js/data.js","js/app.js","js/home.js","js/scholarships.js","js/detail.js","js/guidance.js","js/resources.js","js/account.js","js/admin.js","js/contact.js","assets/logo.svg","assets/favicon.svg"];
self.addEventListener("install", function (e) { e.waitUntil(caches.open(CACHE).then(function (c) { return Promise.all(FILES.map(function (f) { return c.add(f).catch(function () {}); })); })); self.skipWaiting(); });
self.addEventListener("activate", function (e) { e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); })); })); self.clients.claim(); });
self.addEventListener("fetch", function (e) {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(function (r) { var cp = r.clone(); caches.open(CACHE).then(function (c) { c.put(e.request, cp); }); return r; }).catch(function () { return caches.match(e.request).then(function (m) { return m || caches.match("index.html"); }); }));
});
