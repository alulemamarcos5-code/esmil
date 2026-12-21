// Cambia VERSION cada vez que subas archivos nuevos para que la app se actualice.
const VERSION = 'esmil-v9';
const FILES = ['./', 'index.html', 'inicio.html', 'entreno.html', 'aptitudes.html', 'banco.html', 'guia.html', 'progreso.html', 'plan.pdf', 'manifest.json', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

// Primero lo guardado (funciona sin internet); si hay señal, actualiza la copia en segundo plano.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  // Solo se guardan los archivos de la app y las fuentes; nunca las respuestas de la sincronización.
  const u = new URL(e.request.url);
  if (u.origin !== self.location.origin && !/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) return;
  e.respondWith(caches.open(VERSION).then(async c => {
    const hit = await c.match(e.request, { ignoreSearch: true });
    const net = fetch(e.request).then(r => {
      if (r && (r.ok || r.type === 'opaque')) c.put(e.request, r.clone());
      return r;
    }).catch(() => hit);
    return hit || net;
  }));
});
