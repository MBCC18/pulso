/* =========================================================
   PULSO · Service worker (lo que hace que la app funcione sin conexión)
   Estrategias:
   - Noticias (data/news.json): primero internet; si no hay, la última copia guardada.
   - Páginas: primero internet; sin conexión, la versión guardada.
   - Estilos, scripts, iconos y fuentes: se sirven al instante desde la copia
     guardada y se actualizan por detrás para la próxima vez.
   Si cambias la lógica de este archivo, sube VERSION para limpiar lo viejo.
   ========================================================= */
const VERSION = 'pulso-v4';
const SHELL = [
  './', 'index.html', 'manifest.webmanifest',
  'css/styles.css',
  'js/data.js', 'js/prompts.js', 'js/store.js', 'js/ui.js',
  'js/views-core.js', 'js/views-learn.js', 'js/views-prompts.js', 'js/app.js',
  'data/glossary.json',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png', 'icons/favicon-32.png',
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(VERSION)
      .then(cache => cache.addAll(SHELL)
        // Las noticias se guardan desde el principio (si fallan, no pasa nada: se guardarán al pedirlas)
        .then(() => cache.add('data/news.json').catch(() => {})))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

async function networkFirst(request, cacheKey) {
  const cache = await caches.open(VERSION);
  try {
    const response = await fetch(request);
    if (response.ok) cache.put(cacheKey || request, response.clone());
    return response;
  } catch (e) {
    const cached = await cache.match(cacheKey || request, { ignoreSearch: true });
    if (cached) return cached;
    throw e;
  }
}

async function staleWhileRevalidate(request) {
  const cache = await caches.open(VERSION);
  const cached = await cache.match(request, { ignoreSearch: true });
  const update = fetch(request)
    .then(response => { if (response.ok || response.type === 'opaque') cache.put(request, response.clone()); return response; })
    .catch(() => cached);
  return cached || update;
}

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);

  // Fuentes de Google: se guardan para usarlas sin conexión
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    event.respondWith(staleWhileRevalidate(request));
    return;
  }
  // Cualquier otra web externa (enlaces a medios, etc.): no la tocamos
  if (url.origin !== self.location.origin) return;

  if (url.pathname.endsWith('/data/news.json')) {
    event.respondWith(networkFirst(request, new URL('data/news.json', self.registration.scope).href));
  } else if (request.mode === 'navigate') {
    event.respondWith(networkFirst(request, new URL('index.html', self.registration.scope).href));
  } else {
    event.respondWith(staleWhileRevalidate(request));
  }
});
