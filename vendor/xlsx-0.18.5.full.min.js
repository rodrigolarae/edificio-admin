// Vecinoo — Service Worker v3
// Cambios respecto a v2: antes entregaba siempre lo que tenía guardado ("caché primero") y el
// nombre del caché nunca cambiaba, así que los usuarios no recibían las actualizaciones. Ahora:
//  · la página (HTML) se pide primero a internet; solo si no hay conexión se usa la copia guardada
//  · /api/ nunca se guarda (pagos, sesión, datos)
//  · las librerías (vendor/) e íconos salen del caché y se actualizan en segundo plano
const CACHE_NAME = 'vecinoo-v3';

self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

function guardable(r) {
  return r && r.status === 200 && r.type === 'basic' && !r.redirected;
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/api/')) return;           // la API nunca pasa por el caché

  const esDocumento = req.mode === 'navigate' || url.pathname === '/' || url.pathname.endsWith('.html');
  if (esDocumento) {
    e.respondWith(
      fetch(req)
        .then((r) => {
          if (guardable(r)) { const copia = r.clone(); caches.open(CACHE_NAME).then((c) => c.put(req, copia)); }
          return r;
        })
        .catch(() => caches.match(req).then((c) => c || caches.match('/')))
    );
    return;
  }

  e.respondWith(
    caches.match(req).then((guardado) => {
      const red = fetch(req)
        .then((r) => {
          if (guardable(r)) { const copia = r.clone(); caches.open(CACHE_NAME).then((c) => c.put(req, copia)); }
          return r;
        })
        .catch(() => guardado);
      return guardado || red;
    })
  );
});
