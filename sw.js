const CACHE_NAME = "dq-pwa-v15";
const SHELL_ASSETS = [
  "./",
  "./index.html",
  "./manifest.webmanifest?v=15",
  "./TemplateData/favicon.ico"
];
const BUILD_ASSETS = [
  "./Build/WebGL.loader.js?v=15",
  "./Build/WebGL.framework.js.unityweb?v=15",
  "./Build/WebGL.data.unityweb?v=15",
  "./Build/WebGL.wasm.unityweb?v=15"
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return cache.addAll(SHELL_ASSETS).catch(function () {});
    }).then(function () {
      return self.skipWaiting();
    })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys.filter(function (k) { return k !== CACHE_NAME && k.indexOf("dq-pwa-") === 0; })
            .map(function (k) { return caches.delete(k); })
      );
    }).then(function () {
      return self.clients.claim();
    })
  );
});

self.addEventListener("fetch", function (event) {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  // Keep Unity Build/ bundles (compressed .unityweb or uncompressed) network-direct to avoid mobile Cache API quota limits
  if (url.pathname.indexOf("/Build/") !== -1) return;

  event.respondWith(
    fetch(req).then(function (res) {
      if (res && res.status === 200) {
        const copy = res.clone();
        caches.open(CACHE_NAME).then(function (cache) { cache.put(req, copy); }).catch(function () {});
      }
      return res;
    }).catch(function () {
      return caches.match(req);
    })
  );
});
