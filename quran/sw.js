const APP = "quran-app-2f96d1a673", DATA = "quran-data-4a817021";
const CORE = ["./", "./index.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png", "./apple-touch-icon.png"];
const STATIC = ["./quran-hafs18-4a817021.json", "./fonts/hafs18.woff2", "./fonts/naskh-400.woff2", "./fonts/naskh-700.woff2"];
self.addEventListener("install", e => { e.waitUntil(Promise.all([
  caches.open(APP).then(c => c.addAll(CORE)),
  caches.open(DATA).then(async c => { for (const u of STATIC) { if (!(await c.match(u))) await c.add(u); } })
]).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k =>
  (k.startsWith("quran-app-") && k !== APP) || (k.startsWith("quran-data-") && k !== DATA)).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const req = e.request; if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  if (!url.pathname.startsWith(new URL("./", self.registration.scope).pathname)) return;
  if (url.pathname.endsWith("version.json")) return;
  if (req.mode === "navigate") {
    e.respondWith(fetch(req, {cache:"no-cache"}).then(r => { const cp = r.clone(); caches.open(APP).then(c => c.put("./index.html", cp)); return r; })
      .catch(() => caches.match("./index.html")));
    return;
  }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => { if (r.ok) { const cp = r.clone(); caches.open(APP).then(c => c.put(req, cp)); } return r; })));
});
