/* Ha¢ker's Dr@wer service worker.
   One codebase for web + installed app: every web deploy updates the
   installed app automatically. Network-first for pages/API so new
   versions arrive fast; cache-first for hashed assets; stale-while-
   revalidate for catalog data so the library works offline. */
const VERSION = 'hd-v2';
const SHELL_CACHE = `${VERSION}-shell`;
const DATA_CACHE = `${VERSION}-data`;
const ASSET_CACHE = `${VERSION}-assets`;

const PRECACHE = [
  '/',
  '/index.html',
  '/offline.html',
  '/manifest.webmanifest',
  '/muse-avatar.svg',
  '/icons/icon.svg',
  '/icons/maskable.svg',
  '/data/catalog.json',
  '/data/reports.json',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE).then((cache) =>
      Promise.allSettled(PRECACHE.map((url) => cache.add(url)))
    )
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => !key.startsWith(VERSION))
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

async function networkFirst(request, cacheName) {
  const cache = await caches.open(cacheName);
  try {
    const response = await fetch(request);
    if (response && response.ok) cache.put(request, response.clone());
    return response;
  } catch {
    const cached = await cache.match(request);
    if (cached) return cached;
    throw new Error('offline');
  }
}

async function cacheFirst(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response && (response.ok || response.type === 'opaque')) {
    cache.put(request, response.clone());
  }
  return response;
}

async function staleWhileRevalidate(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  const network = fetch(request)
    .then((response) => {
      if (response && response.ok) cache.put(request, response.clone());
      return response;
    })
    .catch(() => cached);
  return cached || network;
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  const sameOrigin = url.origin === self.location.origin;

  // Page navigations: network-first so updates show immediately,
  // cached shell / offline page when there is no connection.
  if (request.mode === 'navigate') {
    event.respondWith(
      networkFirst(request, SHELL_CACHE).catch(async () => {
        const cache = await caches.open(SHELL_CACHE);
        return (
          (await cache.match('/index.html')) ||
          (await cache.match('/offline.html')) ||
          Response.error()
        );
      })
    );
    return;
  }

  if (!sameOrigin) {
    // Book covers and other remote images: cache-first.
    if (request.destination === 'image') {
      event.respondWith(cacheFirst(request, ASSET_CACHE));
    }
    return;
  }

  // API: always fresh, never cached (keys/data stay server-side).
  if (url.pathname.startsWith('/api/')) {
    event.respondWith(
      fetch(request).catch(
        () =>
          new Response(
            JSON.stringify({ error: 'You are offline. Please reconnect and try again.' }),
            { status: 503, headers: { 'Content-Type': 'application/json' } }
          )
      )
    );
    return;
  }

  // Catalog data: instant from cache, refreshed in the background.
  if (url.pathname.startsWith('/data/')) {
    event.respondWith(staleWhileRevalidate(request, DATA_CACHE));
    return;
  }

  // Hashed build assets and icons: cache-first (immutable per deploy).
  if (
    url.pathname.startsWith('/assets/') ||
    url.pathname.startsWith('/icons/') ||
    url.pathname === '/muse-avatar.svg'
  ) {
    event.respondWith(cacheFirst(request, ASSET_CACHE));
    return;
  }

  // Everything else same-origin: network-first with cache fallback.
  event.respondWith(
    networkFirst(request, SHELL_CACHE).catch(() => cacheFirst(request, ASSET_CACHE))
  );
});
