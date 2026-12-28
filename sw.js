/* Service worker: keeps the page shell, photos and fonts available offline. */
const CORE = 'elham-core-v1';
const CORE_FILES = [
    './',
    'index.html',
    'styles.css',
    'manifest.webmanifest',
    'icons/icon-192.png',
    'icons/icon-512.png',
    'photos/author.jpg',
    'photos/wordmark.png',
    'photos/hero-mockup.jpg',
    'photos/fiqh-cover.jpg',
    'photos/noor-cover.jpg',
    'photos/rassail-cover.jpg',
    'photos/ruqya-cover.jpg',
    'photos/lam-nukhlaq-cover.jpg',
    'photos/anwar-cover.jpg',
    'photos/tohr-cover.jpg',
    'fonts/NotoNaskhArabic-Regular.ttf',
    'fonts/NotoNaskhArabic-Bold.ttf',
    'fonts/NotoSansArabic-Regular.ttf',
    'fonts/NotoSansArabic-Medium.ttf'
];

self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CORE).then((cache) => cache.addAll(CORE_FILES)).then(() => self.skipWaiting())
    );
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CORE).map((k) => caches.delete(k)))).then(() => self.clients.claim())
    );
});

self.addEventListener('fetch', (event) => {
    const request = event.request;
    if (request.method !== 'GET') return;
    const url = new URL(request.url);
    if (url.origin !== self.location.origin) return;
    /* Audio is left to the network so seeking keeps working. */
    if (url.pathname.indexOf('/media/') !== -1) return;
    event.respondWith(
        caches.match(request).then((hit) => {
            if (hit) return hit;
            return fetch(request).then((response) => {
                if (response && response.ok) {
                    const copy = response.clone();
                    caches.open(CORE).then((cache) => cache.put(request, copy));
                }
                return response;
            }).catch(() => caches.match('index.html'));
        })
    );
});
