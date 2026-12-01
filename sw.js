/* MG Collections: the small helper that lets the website work like an app.
   It only handles the page itself and the app icons from this website.
   Orders, products, photos and fonts (other websites) are never touched, so ordering behaves exactly as before. */
const CACHE = "mg-app-v2";
const SHELL = ["./", "icon-192.png", "icon-512.png"];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).catch(() => {}).then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", (e) => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== self.location.origin) return;           // other websites (orders, photos, fonts): leave alone
  if (req.mode === "navigate") {                                                      // the page: always the newest when online, the last copy when offline
    e.respondWith(fetch(req).then((res) => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put("./", copy)); } return res; })
      .catch(() => caches.match("./").then((r) => r || Response.error())));
    return;
  }
  if (/\/icon-[^/]*\.png$|apple-touch-icon\.png$/.test(url.pathname)) {               // the app icons: from the saved copy
    e.respondWith(caches.match(req).then((r) => r || fetch(req)));
  }
});
