const CACHE_NAME = "popustomat-26e7d4cdbccc";
const SHELL = ["./", "./index.html", "./logo.png", "./manifest.json", "./grafik.js", "./ph.js", "./sentry-init.js", "./tg.js", "./privacy.html", "./about.html"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE_NAME).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

function cachePutIfOk(key, res) {
  if (res && res.ok && res.status === 200) {
    const copy = res.clone();
    caches.open(CACHE_NAME).then((c) => c.put(key, copy));
  }
}

self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  if (url.pathname.endsWith("/data.json")) {
    e.respondWith(
      fetch(e.request).then((res) => {
        if (res && res.ok && res.status === 200) {
          cachePutIfOk("./data.json", res);
          return res;
        }
        return caches.match("./data.json").then((cached) => cached || res);
      }).catch(() => caches.match("./data.json"))
    );
    return;
  }
  if (url.origin === self.location.origin) {
    if (e.request.mode === "navigate" || url.pathname.endsWith("/") || url.pathname.endsWith("/index.html")) {
      e.respondWith(
        fetch(e.request).then((res) => {
          cachePutIfOk(e.request, res);
          return res;
        }).catch(() => caches.match(e.request).then((cached) => cached || caches.match("./index.html")))
      );
      return;
    }
    e.respondWith(
      caches.match(e.request).then((cached) => {
        const net = fetch(e.request).then((res) => {
          cachePutIfOk(e.request, res);
          return res;
        }).catch(() => cached);
        return cached || net;
      })
    );
  }
});
