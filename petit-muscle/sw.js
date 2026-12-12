// Cache de l'app (coque + SDK Firebase) pour démarrer sans réseau.
// Les données, elles, sont gérées par le cache persistant de Firestore.
const CACHE = "petit-muscle-v5";
const FB = "https://www.gstatic.com/firebasejs/12.6.0/";
const PRECACHE = [
  "./", "index.html", "app.js", "style.css", "manifest.webmanifest", "icon-192.png", "icon-512.png", "fonts/bc-500.woff2", "fonts/bc-600.woff2", "fonts/bc-700.woff2",
  FB + "firebase-app.js", FB + "firebase-auth.js", FB + "firebase-firestore.js",
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Stale-while-revalidate : réponse immédiate depuis le cache, mise à jour en fond.
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  const isApp = url.origin === self.location.origin && url.pathname.startsWith(new URL("./", self.location).pathname);
  if (!isApp && !req.url.startsWith(FB)) return; // Firestore/Auth : laissés au SDK
  e.respondWith(
    caches.open(CACHE).then(async (cache) => {
      // Navigation hors ligne : on retombe toujours sur la page de l'app.
      const cached = (await cache.match(req, { ignoreSearch: true })) || (req.mode === "navigate" ? await cache.match("index.html") : undefined);
      const network = fetch(req)
        .then((res) => { if (res.ok) cache.put(req, res.clone()); return res; })
        .catch(() => cached || Response.error());
      return cached || network;
    })
  );
});
