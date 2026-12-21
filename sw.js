// Cambia VERSION cada vez que subas archivos nuevos.
const VERSION = 'esmil-v11';
const FILES = ['./', 'index.html', 'inicio.html', 'entreno.html', 'aptitudes.html', 'banco.html', 'progreso.html', 'guia.html', 'plan.pdf', 'manifest.json', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];

self.addEventListener('install', e => {
  // cache:'reload' baja los archivos nuevos del servidor, no copias viejas del navegador
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url);
  const font = /fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  // Solo se guardan los archivos de la app y las fuentes; nunca las respuestas de la sincronización.
  if (u.origin !== self.location.origin && !font) return;
  e.respondWith(caches.open(VERSION).then(async c => {
    const hit = await c.match(e.request, { ignoreSearch: true });
    if (font && hit) return hit;
    // Con internet: siempre la versión más nueva (y se guarda). Sin internet: la copia guardada.
    try {
      const r = await fetch(e.request, { cache: 'no-cache' });
      if (r && (r.ok || r.type === 'opaque')) c.put(e.request, r.clone());
      return r;
    } catch (err) {
      return hit || (e.request.mode === 'navigate' ? c.match('index.html') : Response.error());
    }
  }));
});
