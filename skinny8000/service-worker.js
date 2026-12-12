// Cache de l'app pour démarrer sans réseau. Les données sont gérées par le cache Firestore.
const CACHE_NAME = 'petit-muscle-v3';
const FB = 'https://www.gstatic.com/firebasejs/9.6.1/';
const ASSETS_TO_CACHE = [
    './',
    './index.html',
    './style.css',
    './app.js',
    './ui.js',
    './store.js',
    './firebase.js',
    './icon.png',
    './manifest.json',
    FB + 'firebase-app.js',
    FB + 'firebase-firestore.js',
    FB + 'firebase-auth.js',
    'https://cdn.jsdelivr.net/npm/chart.js',
    'https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&display=swap'
];

self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            // Un fichier externe indisponible ne doit pas bloquer l'installation
            .then((cache) => Promise.all(ASSETS_TO_CACHE.map((url) => cache.add(url).catch(() => {}))))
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

// Stale-while-revalidate : réponse immédiate depuis le cache, mise à jour en fond.
self.addEventListener('fetch', (event) => {
    const req = event.request;
    if (req.method !== 'GET') return;
    const url = new URL(req.url);
    // Firestore, Auth et APIs Google : gérés par le SDK, jamais mis en cache ici
    if (/googleapis\.com$/.test(url.hostname) && url.hostname !== 'fonts.googleapis.com') return;
    if (url.pathname.startsWith('/__/')) return;

    event.respondWith(
        caches.open(CACHE_NAME).then(async (cache) => {
            // ignoreSearch : la page charge app.js?v=… et style.css?v=…
            const cached = (await cache.match(req, { ignoreSearch: true }))
                || (req.mode === 'navigate' ? await cache.match('./index.html') : undefined);
            const network = fetch(req)
                .then((res) => { if (res.ok || res.type === 'opaque') cache.put(req, res.clone()); return res; })
                .catch(() => cached || Response.error());
            return cached || network;
        })
    );
});
