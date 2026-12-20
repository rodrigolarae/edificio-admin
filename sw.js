// Vecinoo — Service Worker v4
// Regla general: lo que es de la app (página, js/, styles.css) SIEMPRE se pide primero a internet,
// así cada actualización llega a los usuarios. El caché solo sirve si no hay conexión.
// Solo las librerías de vendor/ y las imágenes salen del caché y se refrescan en segundo plano.
// /api/ nunca se guarda (pagos, sesión, datos).
const CACHE_NAME = 'vecinoo-v4';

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
function guardar(req, r) {
  if (guardable(r)) { const copia = r.clone(); caches.open(CACHE_NAME).then((c) => c.put(req, copia)); }
  return r;
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/api/')) return;

  const esLibreriaOImagen = url.pathname.startsWith('/vendor/') || /\.(png|jpe?g|svg|ico|webp|woff2?)$/i.test(url.pathname);
  if (esLibreriaOImagen) {
    e.respondWith(
      caches.match(req).then((guardado) => {
        const red = fetch(req).then((r) => guardar(req, r)).catch(() => guardado);
        return guardado || red;
      })
    );
    return;
  }

  // Página, js/, styles.css, manifest…: primero internet, y si no hay conexión, la última copia guardada
  e.respondWith(
    fetch(req)
      .then((r) => guardar(req, r))
      .catch(() => caches.match(req).then((c) => c || (req.mode === 'navigate' ? caches.match('/') : Response.error())))
  );
});
