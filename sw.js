const CACHE = "treino-hibrido-v4";
const ASSETS = [
  "./", "./index.html", "./styles.css", "./manifest.json",
  "./js/app.js", "./js/store.js", "./js/data.js", "./js/util.js",
  "./js/ui.js", "./js/charts.js", "./js/timer.js", "./js/settings.js",
  "./js/plan-library.js", "./js/voice.js",
  "./js/screen-today.js", "./js/screen-history.js",
  "./js/screen-stats.js", "./js/screen-plans.js",
  "./icons/icon-192.png", "./icons/icon-512.png",
  "./icons/maskable-512.png", "./icons/apple-touch-180.png"
];

self.addEventListener("install", e => {
  e.waitUntil(
    caches.open(CACHE)
      .then(c => c.addAll(ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

/* Rede primeiro para os arquivos do app (assim uma versão nova chega sozinha),
   caindo pro cache quando estiver offline. */
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    fetch(e.request)
      .then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy)).catch(() => {});
        return res;
      })
      .catch(() => caches.match(e.request).then(hit => hit || caches.match("./index.html")))
  );
});
