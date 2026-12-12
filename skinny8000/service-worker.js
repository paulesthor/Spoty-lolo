const CACHE_NAME = 'skiny8000-v1';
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
    'https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&display=swap',
    'https://cdn.jsdelivr.net/npm/chart.js'
];

// INSTALLATION
self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => {
            console.log('Opened cache');
            return cache.addAll(ASSETS_TO_CACHE);
        })
    );
});

// ACTIVATION (Clean old caches)
self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames.map((cacheName) => {
                    if (cacheName !== CACHE_NAME) {
                        console.log('Deleting old cache:', cacheName);
                        return caches.delete(cacheName);
                    }
                })
            );
        })
    );
});

// FETCH STRATEGY: Stale-While-Revalidate
// 1. Return cached version immediately if available.
// 2. Fetch network version in background and update cache.
self.addEventListener('fetch', (event) => {
    // Ignorer les requêtes non-GET ou vers Firebase (géré par le SDK)
    if (event.request.method !== 'GET' || event.request.url.includes('firestore.googleapis.com')) {
        return;
    }

    event.respondWith(
        caches.open(CACHE_NAME).then(async (cache) => {
            const cachedResponse = await cache.match(event.request);
            const networkFetch = fetch(event.request).then((response) => {
                cache.put(event.request, response.clone());
                return response;
            });

            return cachedResponse || networkFetch;
        })
    );
});
