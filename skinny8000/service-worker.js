// Cache de l'app pour démarrer sans réseau. Les données sont gérées par le cache Firestore.
// Fichiers de l'app : réseau d'abord (versions toujours cohérentes), cache si hors ligne ou réseau trop lent.
// Bibliothèques externes (versionnées) : cache d'abord.
const CACHE_NAME = 'petit-muscle-v5';
const FB = 'https://www.gstatic.com/firebasejs/9.6.1/';
const APP_FILES = ['./', './index.html', './style.css', './app.js', './ui.js', './session.js', './store.js', './firebase.js', './icon.png', './manifest.json'];
const LIBS = [FB + 'firebase-app.js', FB + 'firebase-firestore.js', FB + 'firebase-auth.js', 'https://cdn.jsdelivr.net/npm/chart.js'];
const SLOW_MS = 3000;

self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then((cache) => Promise.all([
                ...APP_FILES.map((u) => fetch(u, { cache: 'no-cache' }).then((r) => r.ok && cache.put(u, r)).catch(() => {})),
                ...LIBS.map((u) => cache.add(u).catch(() => {}))
            ]))
            .then(() => self.skipWaiting())
    );
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys()
            .then((names) => Promise.all(names.filter((n) => n !== CACHE_NAME).map((n) => caches.delete(n))))
            .then(() => self.clients.claim())
    );
});

self.addEventListener('fetch', (event) => {
    const req = event.request;
    if (req.method !== 'GET') return;
    const url = new URL(req.url);
    if (url.pathname.startsWith('/__/')) return;            // pages de connexion Firebase
    if (/googleapis\.com$/.test(url.hostname)) return;      // Firestore / Auth : gérés par le SDK

    if (url.origin === self.location.origin) {
        event.respondWith(networkFirst(req, url));
    } else {
        event.respondWith(caches.match(req).then((c) => c || fetch(req).then((res) => {
            if (res.ok || res.type === 'opaque') caches.open(CACHE_NAME).then((cache) => cache.put(req, res.clone()));
            return res;
        })));
    }
});

async function networkFirst(req, url) {
    const cache = await caches.open(CACHE_NAME);
    const key = req.mode === 'navigate' ? './index.html' : url.pathname;
    const network = fetch(req.mode === 'navigate' ? './index.html' : url.href, { cache: 'no-cache' })
        .then((res) => { if (res.ok) cache.put(key, res.clone()); return res; });
    const cached = await cache.match(key, { ignoreSearch: true });
    if (!cached) return network.catch(() => Response.error());
    // Réseau faible à la salle : au-delà de quelques secondes, on sert la copie locale
    const slow = new Promise((resolve) => setTimeout(() => resolve(cached), SLOW_MS));
    return Promise.race([network.catch(() => cached), slow]);
}
